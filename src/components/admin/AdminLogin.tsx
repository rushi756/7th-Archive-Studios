"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import {
  clearLockoutState,
  createAdminSession,
  createOrUpdateAdminCredential,
  evaluatePasswordStrength,
  loadAdminCredential,
  loadLockoutState,
  MAX_FAILED_ATTEMPTS,
  recordFailedLogin,
  verifyAdminCredentials,
} from "@/src/lib/adminAuth";

export interface AuthenticatedAdminInfo {
  email: string;
  autoLockMinutes: number;
  mode: "neon" | "local";
}

interface AdminLoginProps {
  neonConfigured: boolean;
  setupRequired: boolean;
  onAuthenticated: (admin: AuthenticatedAdminInfo) => void;
  onBackToSite: () => void;
}

export function AdminLogin({
  neonConfigured,
  setupRequired: initialSetupRequired,
  onAuthenticated,
  onBackToSite,
}: AdminLoginProps) {
  const [setupMode, setSetupMode] = useState(initialSetupRequired);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);

  useEffect(() => {
    setSetupMode(initialSetupRequired);
    if (!neonConfigured) {
      const cred = loadAdminCredential();
      setSetupMode(!cred);
      if (cred) setEmail(cred.email);
      const lockout = loadLockoutState();
      if (lockout.lockedUntil > Date.now()) {
        setLockSecondsLeft(Math.ceil((lockout.lockedUntil - Date.now()) / 1000));
      }
    }
  }, [neonConfigured, initialSetupRequired]);

  useEffect(() => {
    if (lockSecondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setLockSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockSecondsLeft]);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || lockSecondsLeft > 0) return;
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid admin email address.");
      return;
    }

    if (setupMode) {
      if (!strength.valid) {
        setError("Password must be at least 8 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    } else if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      if (neonConfigured) {
        const endpoint = setupMode ? "/api/auth/setup" : "/api/auth/login";
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ email: trimmedEmail, password }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          retryAfterSec?: number;
          attemptsRemaining?: number;
          admin?: { email: string; autoLockMinutes: number };
        };

        if (!res.ok) {
          if (data.retryAfterSec) {
            setLockSecondsLeft(data.retryAfterSec);
          }
          const suffix =
            typeof data.attemptsRemaining === "number" && data.attemptsRemaining > 0
              ? ` (${data.attemptsRemaining} attempt${
                  data.attemptsRemaining === 1 ? "" : "s"
                } left)`
              : "";
          setError(`${data.error || "Authentication failed."}${suffix}`);
          return;
        }

        if (data.admin) {
          onAuthenticated({
            email: data.admin.email,
            autoLockMinutes: data.admin.autoLockMinutes,
            mode: "neon",
          });
        }
        return;
      }

      // Local salted PBKDF2-SHA256 fallback while DATABASE_URL is not configured
      if (setupMode) {
        const cred = await createOrUpdateAdminCredential(trimmedEmail, password, 30);
        clearLockoutState();
        createAdminSession(cred.email, cred.autoLockMinutes);
        onAuthenticated({
          email: cred.email,
          autoLockMinutes: cred.autoLockMinutes,
          mode: "local",
        });
        return;
      }

      const stored = loadAdminCredential();
      if (!stored) {
        setSetupMode(true);
        return;
      }

      const ok = await verifyAdminCredentials(trimmedEmail, password, stored);
      if (!ok) {
        const nextLock = recordFailedLogin();
        if (nextLock.lockedUntil > Date.now()) {
          const secs = Math.ceil((nextLock.lockedUntil - Date.now()) / 1000);
          setLockSecondsLeft(secs);
          setError(`Too many failed attempts. Locked for ${secs}s.`);
        } else {
          const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - nextLock.failedAttempts);
          setError(
            `Invalid email or password. (${remaining} attempt${
              remaining === 1 ? "" : "s"
            } left)`
          );
        }
        return;
      }

      clearLockoutState();
      createAdminSession(stored.email, stored.autoLockMinutes);
      onAuthenticated({
        email: stored.email,
        autoLockMinutes: stored.autoLockMinutes,
        mode: "local",
      });
    } catch {
      setError("Network or crypto error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const strengthColor =
    strength.score >= 4
      ? "bg-emerald-500"
      : strength.score === 3
        ? "bg-[#2A44F5]"
        : strength.score === 2
          ? "bg-amber-500"
          : "bg-red-500";

  return (
    <div className="min-h-screen w-full bg-[#F0F1FA] text-[#0E0F14] flex flex-col justify-between p-5 sm:p-10 relative overflow-hidden">
      {/* Subtle architectural cobalt aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-35"
        style={{
          background:
            "radial-gradient(circle, rgba(42,68,245,0.28) 0%, rgba(66,212,232,0.12) 45%, rgba(240,241,250,0) 72%)",
        }}
      />

      {/* Top Row */}
      <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E0F14]/72 hover:text-[#2A44F5] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Live Site</span>
        </button>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-mono font-semibold uppercase tracking-[0.14em] border ${
            neonConfigured
              ? "bg-emerald-500/10 text-emerald-800 border-emerald-500/25"
              : "bg-white text-[#0E0F14]/68 border-[#0E0F14]/12"
          }`}
        >
          <Database className="w-3 h-3" />
          <span>{neonConfigured ? "Neon Postgres Connected" : "Local Fallback Mode"}</span>
        </span>
      </div>

      {/* Centered Card */}
      <div className="relative z-10 w-full max-w-md mx-auto my-10">
        <div className="rounded-[28px] bg-white border border-[#0E0F14]/10 shadow-[0_28px_80px_rgba(24,30,68,0.1)] p-7 sm:p-9 space-y-6">
          <div className="space-y-2.5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#07090F] text-[#42D4E8] mx-auto flex items-center justify-center shadow-lg">
              {setupMode ? (
                <ShieldCheck className="w-6 h-6" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>

            <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#2A44F5] font-semibold">
              7TH ARCHIVE · STUDIO ADMIN
            </div>

            <h1
              className="text-2xl sm:text-3xl font-bold tracking-[-0.035em] text-[#0E0F14]"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              {setupMode ? "Create Admin Account" : "Sign In to Admin"}
            </h1>

            <p className="text-xs sm:text-sm text-[#0E0F14]/62 leading-relaxed">
              {setupMode
                ? neonConfigured
                  ? "First-time setup: this account is stored in Neon Postgres with scrypt hashing and HttpOnly sessions."
                  : "Set up your admin email and passcode (hashed locally with salted PBKDF2-SHA256)."
                : "Enter your studio credentials to manage videos, tiles, and enquiries."}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@7tharchivestudios.com"
                className="w-full rounded-xl border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-4 py-3 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/38 focus:outline-none focus:border-[#2A44F5] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={setupMode ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#0E0F14]/15 bg-[#F0F1FA]/55 pl-4 pr-11 py-3 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/38 focus:outline-none focus:border-[#2A44F5] focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0E0F14]/45 hover:text-[#2A44F5] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {setupMode && password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`h-1 rounded-full transition-colors ${
                          strength.score >= lvl ? strengthColor : "bg-[#0E0F14]/10"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-[10.5px] font-mono text-[#0E0F14]/55">
                    Strength: {strength.label}
                  </div>
                </div>
              )}
            </div>

            {setupMode && (
              <div>
                <label
                  htmlFor="admin-login-confirm"
                  className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-login-confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-4 py-3 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/38 focus:outline-none focus:border-[#2A44F5] focus:bg-white transition-colors"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-500/8 border border-red-500/25 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || lockSecondsLeft > 0}
              className="w-full h-12 rounded-full bg-[#0E0F14] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#2A44F5] disabled:opacity-50 transition-colors cursor-pointer"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              {lockSecondsLeft > 0
                ? `Locked (${lockSecondsLeft}s)`
                : submitting
                  ? "Verifying..."
                  : setupMode
                    ? "Create Admin Account"
                    : "Sign In"}
            </button>
          </form>

          {!neonConfigured && (
            <details className="rounded-xl bg-[#F0F1FA]/80 border border-[#0E0F14]/10 p-3.5 text-[11px] text-[#0E0F14]/70">
              <summary className="font-semibold cursor-pointer text-[#2A44F5]">
                Connect Neon Postgres for server-side security
              </summary>
              <p className="mt-2 leading-relaxed">
                Create a free database at{" "}
                <span className="font-mono">console.neon.tech</span>, add{" "}
                <span className="font-mono">DATABASE_URL</span> to a local{" "}
                <span className="font-mono">.env</span> file (see{" "}
                <span className="font-mono">.env.example</span>), and restart{" "}
                <span className="font-mono">npm run dev</span>. Tables are created
                automatically.
              </p>
            </details>
          )}
        </div>
      </div>

      {/* Footer Security Note */}
      <div className="relative z-10 text-center text-[11px] font-mono text-[#0E0F14]/45">
        {neonConfigured
          ? "Secured by Neon Postgres · scrypt password hashing · HttpOnly session cookies · rate-limited login"
          : "Local mode active · salted PBKDF2-SHA256 · add DATABASE_URL in .env to enable Neon Postgres auth"}
      </div>
    </div>
  );
}
