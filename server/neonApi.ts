import crypto from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { neon } from "@neondatabase/serverless";

const SESSION_COOKIE_NAME = "7th_admin_session";
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MS = 60_000;
const CONTENT_ROW_ID = "primary";

const loginFailures = new Map<string, { count: number; lockedUntil: number }>();
let schemaReady = false;
let schemaPromise: Promise<void> | null = null;

function getDatabaseUrl(): string {
  return (process.env.DATABASE_URL || "").trim();
}

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) return null;
  return { email, password };
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(url);
}

async function ensureSchema() {
  if (schemaReady) return;
  if (schemaPromise) return schemaPromise;
  schemaPromise = (async () => {
    const sql = getSql();
    await sql`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        password_salt TEXT NOT NULL,
        auto_lock_minutes INTEGER NOT NULL DEFAULT 30,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        admin_user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS studio_content (
        id TEXT PRIMARY KEY,
        content JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS enquiries (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL CHECK (type IN ('service', 'meeting')),
        status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'scheduled', 'archived')),
        full_name TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        admin_notes TEXT NOT NULL DEFAULT '',
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    schemaReady = true;
  })().catch((err) => {
    schemaPromise = null;
    throw err;
  });
  return schemaPromise;
}

function hashPasswordScrypt(password: string, saltHex: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, saltHex, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key.toString("hex"));
    });
  });
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

function isSecureRequest(req: IncomingMessage): boolean {
  const proto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
  if (proto === "https") return true;
  return process.env.NODE_ENV === "production";
}

function setSessionCookie(
  req: IncomingMessage,
  res: ServerResponse,
  token: string,
  maxAgeSeconds: number
) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecureRequest(req)) {
    parts.push("Secure");
  }
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(req: IncomingMessage, res: ServerResponse) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    "Max-Age=0",
  ];
  if (isSecureRequest(req)) {
    parts.push("Secure");
  }
  res.setHeader("Set-Cookie", parts.join("; "));
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > 10 * 1024 * 1024) {
      throw new Error("Payload too large");
    }
    chunks.push(buf);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString("utf8");
  if (!text.trim()) return {};
  return JSON.parse(text) as Record<string, unknown>;
}

function getClientKey(req: IncomingMessage): string {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return fwd || req.socket.remoteAddress || "local";
}

function checkRateLimit(clientKey: string): { locked: boolean; retryAfterSec: number } {
  const state = loginFailures.get(clientKey);
  if (!state) return { locked: false, retryAfterSec: 0 };
  const now = Date.now();
  if (state.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSec: Math.ceil((state.lockedUntil - now) / 1000),
    };
  }
  if (state.lockedUntil > 0 && state.lockedUntil <= now) {
    loginFailures.delete(clientKey);
  }
  return { locked: false, retryAfterSec: 0 };
}

function recordFailure(clientKey: string): { count: number; lockedUntil: number } {
  const now = Date.now();
  const prev = loginFailures.get(clientKey);
  const count = (prev && prev.lockedUntil <= now ? prev.count : 0) + 1;
  const lockedUntil = count >= MAX_FAILED_LOGINS ? now + LOCKOUT_MS : 0;
  const next = { count, lockedUntil };
  loginFailures.set(clientKey, next);
  return next;
}

interface AuthenticatedAdmin {
  id: number;
  email: string;
  autoLockMinutes: number;
  tokenHash: string;
}

async function getAuthenticatedAdmin(
  req: IncomingMessage
): Promise<AuthenticatedAdmin | null> {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const tokenHash = sha256Hex(token);
  const sql = getSql();
  const rows = (await sql`
    SELECT s.token_hash, u.id, u.email, u.auto_lock_minutes
    FROM admin_sessions s
    JOIN admin_users u ON u.id = s.admin_user_id
    WHERE s.token_hash = ${tokenHash}
      AND s.expires_at > NOW()
    LIMIT 1
  `) as Array<{
    token_hash: string;
    id: number;
    email: string;
    auto_lock_minutes: number;
  }>;

  if (!rows.length) return null;
  const row = rows[0];
  return {
    id: row.id,
    email: row.email,
    autoLockMinutes: row.auto_lock_minutes,
    tokenHash: row.token_hash,
  };
}

function mapEnquiryRow(row: {
  id: string;
  type: string;
  status: string;
  full_name: string;
  email: string;
  phone: string;
  admin_notes: string;
  payload: Record<string, unknown>;
  created_at: string;
}) {
  return {
    ...(row.payload || {}),
    id: row.id,
    type: row.type,
    status: row.status,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    adminNotes: row.admin_notes,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function handleNeonApiRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  const rawUrl = req.url || "/";
  const url = new URL(rawUrl, "http://localhost");
  const pathname = url.pathname;
  const method = (req.method || "GET").toUpperCase();

  if (!pathname.startsWith("/api/")) {
    return false;
  }

  // Health & DB configuration status
  if (pathname === "/api/health" && method === "GET") {
    const configured = Boolean(getDatabaseUrl());
    sendJson(res, 200, { ok: true, neonConfigured: configured });
    return true;
  }

  if (!getDatabaseUrl()) {
    if (pathname === "/api/auth/session" && method === "GET") {
      sendJson(res, 200, {
        neonConfigured: false,
        setupRequired: false,
        authenticated: false,
        admin: null,
      });
      return true;
    }
    sendJson(res, 503, {
      error: "Neon DATABASE_URL is not configured on the server yet.",
      neonConfigured: false,
    });
    return true;
  }

  try {
    await ensureSchema();
    const sql = getSql();

    // ── AUTH: Session check ──
    if (pathname === "/api/auth/session" && method === "GET") {
      const envCreds = getEnvAdminCredentials();
      const countRows = (await sql`
        SELECT COUNT(*)::int AS count FROM admin_users
      `) as Array<{ count: number }>;
      const setupRequired = envCreds ? false : (countRows[0]?.count ?? 0) === 0;
      const admin = setupRequired ? null : await getAuthenticatedAdmin(req);
      sendJson(res, 200, {
        neonConfigured: true,
        envAuthEnabled: Boolean(envCreds),
        setupRequired,
        authenticated: Boolean(admin),
        admin: admin
          ? { email: admin.email, autoLockMinutes: admin.autoLockMinutes }
          : null,
      });
      return true;
    }

    // ── AUTH: First-run Admin Setup (only allowed when no .env admin & admin_users is empty) ──
    if (pathname === "/api/auth/setup" && method === "POST") {
      if (getEnvAdminCredentials()) {
        sendJson(res, 403, {
          error: "Admin credentials are managed via server .env (ADMIN_EMAIL / ADMIN_PASSWORD).",
        });
        return true;
      }
      const countRows = (await sql`
        SELECT COUNT(*)::int AS count FROM admin_users
      `) as Array<{ count: number }>;
      if ((countRows[0]?.count ?? 0) > 0) {
        sendJson(res, 403, {
          error: "Admin account already exists. Please sign in.",
        });
        return true;
      }

      const body = await readJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const autoLockMinutes = Math.max(
        5,
        Math.min(240, Number(body.autoLockMinutes) || 30)
      );

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        sendJson(res, 400, { error: "Please enter a valid admin email." });
        return true;
      }
      if (password.length < 8) {
        sendJson(res, 400, {
          error: "Password must be at least 8 characters.",
        });
        return true;
      }

      const saltHex = crypto.randomBytes(16).toString("hex");
      const hashHex = await hashPasswordScrypt(password, saltHex);

      const inserted = (await sql`
        INSERT INTO admin_users (email, password_hash, password_salt, auto_lock_minutes)
        VALUES (${email}, ${hashHex}, ${saltHex}, ${autoLockMinutes})
        RETURNING id, email, auto_lock_minutes
      `) as Array<{ id: number; email: string; auto_lock_minutes: number }>;

      const user = inserted[0];
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = sha256Hex(token);
      const ttlSec = autoLockMinutes * 60;
      const expiresAt = new Date(Date.now() + ttlSec * 1000).toISOString();

      await sql`
        INSERT INTO admin_sessions (token_hash, admin_user_id, expires_at)
        VALUES (${tokenHash}, ${user.id}, ${expiresAt})
      `;

      setSessionCookie(req, res, token, ttlSec);
      sendJson(res, 201, {
        authenticated: true,
        admin: { email: user.email, autoLockMinutes: user.auto_lock_minutes },
      });
      return true;
    }

    // ── AUTH: Login ──
    if (pathname === "/api/auth/login" && method === "POST") {
      const clientKey = getClientKey(req);
      const rl = checkRateLimit(clientKey);
      if (rl.locked) {
        sendJson(res, 429, {
          error: `Too many failed attempts. Try again in ${rl.retryAfterSec}s.`,
          retryAfterSec: rl.retryAfterSec,
        });
        return true;
      }

      const body = await readJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");

      if (!email || !password) {
        sendJson(res, 400, { error: "Email and password are required." });
        return true;
      }

      const envCreds = getEnvAdminCredentials();
      let user: {
        id: number;
        email: string;
        auto_lock_minutes: number;
      };

      if (envCreds) {
        const emailOk = timingSafeStringEqual(email, envCreds.email);
        const passOk = timingSafeStringEqual(password, envCreds.password);
        if (!emailOk || !passOk) {
          const fail = recordFailure(clientKey);
          sendJson(res, 401, {
            error: "Invalid admin ID or password.",
            attemptsRemaining: Math.max(0, MAX_FAILED_LOGINS - fail.count),
          });
          return true;
        }

        // Sync env admin identity into Neon so admin_sessions references a real row
        const saltHex = crypto.randomBytes(16).toString("hex");
        const hashHex = await hashPasswordScrypt(envCreds.password, saltHex);
        const synced = (await sql`
          INSERT INTO admin_users (email, password_hash, password_salt, auto_lock_minutes)
          VALUES (${envCreds.email}, ${hashHex}, ${saltHex}, 30)
          ON CONFLICT (email)
          DO UPDATE SET updated_at = NOW()
          RETURNING id, email, auto_lock_minutes
        `) as Array<{ id: number; email: string; auto_lock_minutes: number }>;
        user = synced[0];
      } else {
        const rows = (await sql`
          SELECT id, email, password_hash, password_salt, auto_lock_minutes
          FROM admin_users
          WHERE email = ${email}
          LIMIT 1
        `) as Array<{
          id: number;
          email: string;
          password_hash: string;
          password_salt: string;
          auto_lock_minutes: number;
        }>;

        if (!rows.length) {
          const fail = recordFailure(clientKey);
          sendJson(res, 401, {
            error: "Invalid email or password.",
            attemptsRemaining: Math.max(0, MAX_FAILED_LOGINS - fail.count),
          });
          return true;
        }

        const row = rows[0];
        const computed = await hashPasswordScrypt(password, row.password_salt);
        if (!timingSafeHexEqual(computed, row.password_hash)) {
          const fail = recordFailure(clientKey);
          sendJson(res, 401, {
            error: "Invalid email or password.",
            attemptsRemaining: Math.max(0, MAX_FAILED_LOGINS - fail.count),
          });
          return true;
        }
        user = {
          id: row.id,
          email: row.email,
          auto_lock_minutes: row.auto_lock_minutes,
        };
      }

      loginFailures.delete(clientKey);

      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = sha256Hex(token);
      const ttlSec = Math.max(5, user.auto_lock_minutes) * 60;
      const expiresAt = new Date(Date.now() + ttlSec * 1000).toISOString();

      await sql`DELETE FROM admin_sessions WHERE expires_at <= NOW()`;
      await sql`
        INSERT INTO admin_sessions (token_hash, admin_user_id, expires_at)
        VALUES (${tokenHash}, ${user.id}, ${expiresAt})
      `;

      setSessionCookie(req, res, token, ttlSec);
      sendJson(res, 200, {
        authenticated: true,
        admin: { email: user.email, autoLockMinutes: user.auto_lock_minutes },
      });
      return true;
    }

    // ── AUTH: Logout ──
    if (pathname === "/api/auth/logout" && method === "POST") {
      const cookies = parseCookies(req);
      const token = cookies[SESSION_COOKIE_NAME];
      if (token) {
        const tokenHash = sha256Hex(token);
        await sql`DELETE FROM admin_sessions WHERE token_hash = ${tokenHash}`;
      }
      clearSessionCookie(req, res);
      sendJson(res, 200, { ok: true });
      return true;
    }

    // ── AUTH: Change password (authenticated only) ──
    if (pathname === "/api/auth/change-password" && method === "POST") {
      const admin = await getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: "Authentication required." });
        return true;
      }
      if (getEnvAdminCredentials()) {
        sendJson(res, 400, {
          error:
            "Admin ID and password are managed in .env (ADMIN_EMAIL / ADMIN_PASSWORD). Update them there and restart the server.",
        });
        return true;
      }

      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      const autoLockMinutes = body.autoLockMinutes
        ? Math.max(5, Math.min(240, Number(body.autoLockMinutes) || 30))
        : admin.autoLockMinutes;

      if (newPassword.length < 8) {
        sendJson(res, 400, {
          error: "New password must be at least 8 characters.",
        });
        return true;
      }

      const rows = (await sql`
        SELECT password_hash, password_salt
        FROM admin_users WHERE id = ${admin.id} LIMIT 1
      `) as Array<{ password_hash: string; password_salt: string }>;

      if (!rows.length) {
        sendJson(res, 404, { error: "Admin account not found." });
        return true;
      }

      const currentHash = await hashPasswordScrypt(
        currentPassword,
        rows[0].password_salt
      );
      if (!timingSafeHexEqual(currentHash, rows[0].password_hash)) {
        sendJson(res, 401, { error: "Current password is incorrect." });
        return true;
      }

      const newSalt = crypto.randomBytes(16).toString("hex");
      const newHash = await hashPasswordScrypt(newPassword, newSalt);

      await sql`
        UPDATE admin_users
        SET password_hash = ${newHash},
            password_salt = ${newSalt},
            auto_lock_minutes = ${autoLockMinutes},
            updated_at = NOW()
        WHERE id = ${admin.id}
      `;

      // Revoke all other sessions
      await sql`
        DELETE FROM admin_sessions
        WHERE admin_user_id = ${admin.id}
          AND token_hash <> ${admin.tokenHash}
      `;

      sendJson(res, 200, {
        ok: true,
        admin: { email: admin.email, autoLockMinutes },
      });
      return true;
    }

    // ── CONTENT: Public GET / Admin PUT ──
    if (pathname === "/api/content" && method === "GET") {
      const rows = (await sql`
        SELECT content, updated_at FROM studio_content WHERE id = ${CONTENT_ROW_ID} LIMIT 1
      `) as Array<{ content: Record<string, unknown>; updated_at: string }>;
      if (!rows.length) {
        sendJson(res, 200, { content: null });
        return true;
      }
      sendJson(res, 200, {
        content: {
          ...rows[0].content,
          updatedAt: new Date(rows[0].updated_at).toISOString(),
        },
      });
      return true;
    }

    if (pathname === "/api/content" && method === "PUT") {
      const admin = await getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: "Authentication required." });
        return true;
      }
      const body = await readJsonBody(req);
      const content = body.content ?? body;
      const saved = (await sql`
        INSERT INTO studio_content (id, content, updated_at)
        VALUES (${CONTENT_ROW_ID}, ${JSON.stringify(content)}::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()
        RETURNING content, updated_at
      `) as Array<{ content: Record<string, unknown>; updated_at: string }>;

      sendJson(res, 200, {
        content: {
          ...saved[0].content,
          updatedAt: new Date(saved[0].updated_at).toISOString(),
        },
      });
      return true;
    }

    // ── ENQUIRIES: Public POST ──
    if (pathname === "/api/enquiries" && method === "POST") {
      const body = await readJsonBody(req);
      const type = body.type === "meeting" ? "meeting" : "service";
      const id =
        typeof body.id === "string" && body.id.trim()
          ? body.id.trim()
          : `ENQ-${Date.now().toString(36).toUpperCase()}-${crypto
              .randomBytes(2)
              .toString("hex")
              .toUpperCase()}`;

      const fullName = String(body.fullName || "").slice(0, 200);
      const email = String(body.email || "").slice(0, 200);
      const phone = String(body.phone || "").slice(0, 80);

      const payload: Record<string, unknown> = {
        selectedServices: body.selectedServices,
        projectBrief: body.projectBrief,
        customRequestNote: body.customRequestNote,
        referenceFileNames: body.referenceFileNames,
        communicationMethod: body.communicationMethod,
        enquiryCategory: body.enquiryCategory,
        purpose: body.purpose,
        preferredDate: body.preferredDate,
        preferredTimeSlot: body.preferredTimeSlot,
        durationMinutes: body.durationMinutes,
        timezone: body.timezone,
      };

      const inserted = (await sql`
        INSERT INTO enquiries (id, type, status, full_name, email, phone, admin_notes, payload)
        VALUES (${id}, ${type}, 'new', ${fullName}, ${email}, ${phone}, '', ${JSON.stringify(payload)}::jsonb)
        RETURNING id, type, status, full_name, email, phone, admin_notes, payload, created_at
      `) as Array<{
        id: string;
        type: string;
        status: string;
        full_name: string;
        email: string;
        phone: string;
        admin_notes: string;
        payload: Record<string, unknown>;
        created_at: string;
      }>;

      sendJson(res, 201, { enquiry: mapEnquiryRow(inserted[0]) });
      return true;
    }

    // ── ENQUIRIES: Admin GET / PATCH / DELETE ──
    if (pathname === "/api/enquiries" && method === "GET") {
      const admin = await getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: "Authentication required." });
        return true;
      }
      const rows = (await sql`
        SELECT id, type, status, full_name, email, phone, admin_notes, payload, created_at
        FROM enquiries
        ORDER BY created_at DESC
        LIMIT 500
      `) as Array<{
        id: string;
        type: string;
        status: string;
        full_name: string;
        email: string;
        phone: string;
        admin_notes: string;
        payload: Record<string, unknown>;
        created_at: string;
      }>;
      sendJson(res, 200, { enquiries: rows.map(mapEnquiryRow) });
      return true;
    }

    const enquiryMatch = pathname.match(/^\/api\/enquiries\/([^/]+)$/);
    if (enquiryMatch) {
      const admin = await getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: "Authentication required." });
        return true;
      }
      const id = decodeURIComponent(enquiryMatch[1]);

      if (method === "PATCH") {
        const body = await readJsonBody(req);
        const allowedStatuses = new Set(["new", "in_review", "scheduled", "archived"]);
        const nextStatus =
          typeof body.status === "string" && allowedStatuses.has(body.status)
            ? body.status
            : null;
        const nextNotes =
          typeof body.adminNotes === "string" ? body.adminNotes : null;

        const updated = (await sql`
          UPDATE enquiries
          SET status = COALESCE(${nextStatus}, status),
              admin_notes = COALESCE(${nextNotes}, admin_notes)
          WHERE id = ${id}
          RETURNING id, type, status, full_name, email, phone, admin_notes, payload, created_at
        `) as Array<{
          id: string;
          type: string;
          status: string;
          full_name: string;
          email: string;
          phone: string;
          admin_notes: string;
          payload: Record<string, unknown>;
          created_at: string;
        }>;
        if (!updated.length) {
          sendJson(res, 404, { error: "Enquiry not found." });
          return true;
        }
        sendJson(res, 200, { enquiry: mapEnquiryRow(updated[0]) });
        return true;
      }

      if (method === "DELETE") {
        await sql`DELETE FROM enquiries WHERE id = ${id}`;
        sendJson(res, 200, { ok: true });
        return true;
      }
    }

    sendJson(res, 404, { error: "API route not found." });
    return true;
  } catch (err) {
    console.error("[neonApi error]", err);
    sendJson(res, 500, {
      error: "Internal server error handling request.",
    });
    return true;
  }
}
