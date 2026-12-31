"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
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
  envManaged?: boolean;
}

interface AdminLoginProps {
  neonConfigured: boolean;
  envAuthEnabled?: boolean;
  setupRequired: boolean;
  connectionError?: string | null;
  onRetryConnection?: () => void;
  onAuthenticated: (admin: AuthenticatedAdminInfo) => void;
  onBackToSite: () => void;
}

export function AdminLogin({
  neonConfigured,
  envAuthEnabled = false,
  setupRequired: initialSetupRequired,
  connectionError = null,
  onRetryConnection,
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
    if (neonConfigured) {
      setSetupMode(initialSetupRequired);
      return;
    }
    const cred = loadAdminCredential();
    setSetupMode(!cred);
    if (cred) setEmail(cred.email);
    const lockout = loadLockoutState();
    if (lockout.lockedUntil > Date.now()) {
      setLockSecondsLeft(Math.ceil((lockout.lockedUntil - Date.now()) / 1000));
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
  const passwordChecks = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Upper & lowercase", ok: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    { label: "Number", ok: /\d/.test(password) },
    { label: "Symbol", ok: /[^A-Za-z0-9]/.test(password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || lockSecondsLeft > 0 || connectionError) return;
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
            envManaged: envAuthEnabled,
          });
        }
        return;
      }

      // Local salted PBKDF2-SHA256 fallback (only when DATABASE_URL is absent)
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
      setError("Could not reach the authentication server. Please try again.");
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
    <div className="min-h-screen w-full bg-[#F0F1FA] text-[#0E0F14] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand & Security Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#07090F] text-white relative overflow-hidden flex-col justify-between p-12 border-r border-white/10">
        {/* Atmospheric glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-45"
          style={{
            background:
              "radial-gradient(circle, rgba(42,68,245,0.65) 0%, rgba(42,68,245,0) 72%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 w-[360px] h-[360px] rounded-full blur-3xl opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(66,212,232,0.55) 0%, rgba(66,212,232,0) 72%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div>
            <div
              className="text-sm font-bold tracking-[0.22em] uppercase text-white"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              7TH ARCHIVE
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#42D4E8] mt-1">
              Studio Admin Console
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.14em] border ${
              neonConfigured
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                : "bg-white/10 text-white/75 border-white/15"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                neonConfigured ? "bg-emerald-400 animate-pulse" : "bg-amber-300"
              }`}
            />
            <span>{neonConfigured ? "Neon Live" : "Local Mode"}</span>
          </span>
        </div>

        <div className="relative z-10 space-y-6 my-auto py-12">
          <h2
            className="text-4xl xl:text-5xl font-bold tracking-[-0.04em] leading-[0.98] text-white"
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            Control videos,
            <br />
            tiles &amp; enquiries
            <br />
            <span className="text-[#42D4E8]">securely.</span>
          </h2>

          <p className="text-sm text-white/62 leading-relaxed max-w-sm">
            Manage your live showreel, featured project grid, 3D sphere tiles,
            and every incoming client booking request from one protected console.
          </p>

          <ul className="space-y-3 pt-4 border-t border-white/10 text-xs text-white/78">
            {[
              {
                icon: Database,
                text: neonConfigured
                  ? "Connected to Neon Postgres (server-side only)"
                  : "Ready for Neon Postgres via DATABASE_URL",
              },
              {
                icon: KeyRound,
                text: "Salted scrypt hashing with constant-time verification",
              },
              {
                icon: ShieldCheck,
                text: "HttpOnly session cookies hashed inside Postgres",
              },
              {
                icon: Lock,
                text: "Rate-limited login (5 attempts → 60s lockout)",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.text} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center text-[#42D4E8] shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-white/45">
          <span>© 2026 7TH ARCHIVE STUDIOS</span>
          <span>/admin</span>
        </div>
      </aside>

      {/* Right Authentication Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E0F14]/70 hover:text-[#2A44F5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Live Site</span>
          </button>

          <span
            className={`lg:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-[0.14em] border ${
              neonConfigured
                ? "bg-emerald-500/10 text-emerald-800 border-emerald-500/25"
                : "bg-white text-[#0E0F14]/70 border-[#0E0F14]/12"
            }`}
          >
            <Database className="w-3 h-3" />
            <span>{neonConfigured ? "Neon Live" : "Local Mode"}</span>
          </span>
        </div>

        <div className="w-full max-w-md mx-auto my-10">
          <div className="rounded-[28px] bg-white border border-[#0E0F14]/10 shadow-[0_24px_70px_rgba(24,30,68,0.08)] p-7 sm:p-10 space-y-6">
            <div className="space-y-2">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#2A44F5] font-semibold">
                {connectionError
                  ? "Connection Issue"
                  : setupMode
                    ? "First-Time Setup"
                    : "Admin Authentication"}
              </div>
              <h1
                className="text-3xl font-bold tracking-[-0.035em] text-[#0E0F14]"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                {connectionError
                  ? "Server Unavailable"
                  : setupMode
                    ? "Create Admin Account"
                    : "Welcome Back"}
              </h1>
              <p className="text-xs sm:text-sm text-[#0E0F14]/62 leading-relaxed">
                {connectionError
                  ? connectionError
                  : setupMode
                    ? neonConfigured
                      ? "No admin account exists yet. Create your master login stored securely in Neon Postgres."
                      : "Create a local admin login hashed with salted PBKDF2-SHA256."
                    : envAuthEnabled
                      ? "Sign in with your ADMIN_EMAIL and ADMIN_PASSWORD configured in .env."
                      : "Sign in with your studio credentials to open the admin console."}
              </p>
            </div>

            {connectionError ? (
              <div className="space-y-4 pt-2">
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 text-xs text-amber-900 leading-relaxed">
                  If you just added <span className="font-mono">DATABASE_URL</span>{" "}
                  to <span className="font-mono">.env</span>, stop and restart{" "}
                  <span className="font-mono">npm run dev</span> so Vite picks up
                  your environment variables.
                </div>

                {onRetryConnection && (
                  <button
                    type="button"
                    onClick={onRetryConnection}
                    className="w-full h-12 rounded-full bg-[#2A44F5] text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 hover:bg-[#1F34C9] cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry Connection</span>
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-login-email"
                    className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#0E0F14]/38 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-login-email"
                      type="email"
                      autoComplete="email"
                      autoFocus
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@7tharchivestudios.com"
                      className="w-full rounded-xl border border-[#0E0F14]/15 bg-[#F0F1FA]/55 pl-10 pr-4 py-3 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/38 focus:outline-none focus:border-[#2A44F5] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-login-password"
                    className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#0E0F14]/38 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={setupMode ? "new-password" : "current-password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-xl border border-[#0E0F14]/15 bg-[#F0F1FA]/55 pl-10 pr-11 py-3 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/38 focus:outline-none focus:border-[#2A44F5] focus:bg-white transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#0E0F14]/45 hover:text-[#2A44F5] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {setupMode && password.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="grid grid-cols-4 gap-1.5 flex-1">
                          {[1, 2, 3, 4].map((lvl) => (
                            <span
                              key={lvl}
                              className={`h-1.5 rounded-full transition-colors ${
                                strength.score >= lvl
                                  ? strengthColor
                                  : "bg-[#0E0F14]/10"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10.5px] font-mono font-semibold text-[#0E0F14]/65">
                          {strength.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        {passwordChecks.map((check) => (
                          <span
                            key={check.label}
                            className={`inline-flex items-center gap-1.5 ${
                              check.ok ? "text-emerald-700" : "text-[#0E0F14]/45"
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            <span>{check.label}</span>
                          </span>
                        ))}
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
                  className="w-full h-12 rounded-full bg-[#0E0F14] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#2A44F5] disabled:opacity-50 transition-colors cursor-pointer shadow-[0_10px_28px_rgba(14,15,20,0.16)]"
                  style={{ fontFamily: "var(--font-display-agency)" }}
                >
                  {lockSecondsLeft > 0
                    ? `Locked (${lockSecondsLeft}s)`
                    : submitting
                      ? "Verifying..."
                      : setupMode
                        ? "Create Secure Account"
                        : "Sign In"}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="text-center text-[11px] font-mono text-[#0E0F14]/45">
          {neonConfigured
            ? "Protected by Neon Postgres · scrypt hashing · HttpOnly session cookies"
            : "Local fallback mode · restart npm run dev after configuring .env"}
        </div>
      </main>
    </div>
  );
}
