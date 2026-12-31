"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Film,
  Globe,
  Inbox,
  LayoutGrid,
  LogOut,
  Orbit,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import type { StudioAvailabilityStatus } from "@/src/data/agencyConfig";
import {
  fetchEnquiriesRemote,
  getVideoEmbedUrl,
  loadStudioContent,
  resetStudioContent,
  saveStudioContent,
  saveStudioContentRemote,
  useEnquiries,
  type AdminProjectItem,
  type ShowreelFrameItem,
  type StudioContent,
} from "@/src/lib/studioStore";
import {
  clearAdminCredential,
  createOrUpdateAdminCredential,
  destroyAdminSession,
  evaluatePasswordStrength,
  loadActiveAdminSession,
  loadAdminCredential,
  touchAdminSession,
  updateAdminAutoLock,
  verifyAdminCredentials,
} from "@/src/lib/adminAuth";
import { ImageFieldPicker } from "@/src/components/admin/ImageFieldPicker";
import { EnquiriesManager } from "@/src/components/admin/EnquiriesManager";
import {
  AdminLogin,
  type AuthenticatedAdminInfo,
} from "@/src/components/admin/AdminLogin";

type AdminTab =
  | "overview"
  | "enquiries"
  | "videos"
  | "projects"
  | "sphere"
  | "brand"
  | "security";

interface AdminPortalProps {
  onBackToSite: () => void;
}

const TABS: Array<{ id: AdminTab; label: string; icon: typeof Inbox }> = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "videos", label: "Videos & Reel", icon: Film },
  { id: "projects", label: "Project Tiles", icon: Globe },
  { id: "sphere", label: "Sphere Tiles", icon: Orbit },
  { id: "brand", label: "Copy & Brand", icon: Settings },
  { id: "security", label: "Security", icon: ShieldCheck },
];

function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 5)}`;
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const nextIdx = index + direction;
  if (nextIdx < 0 || nextIdx >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIdx, 0, moved);
  return copy;
}

export function AdminPortal({ onBackToSite }: AdminPortalProps) {
  const [authChecking, setAuthChecking] = useState(true);
  const [authCheckNonce, setAuthCheckNonce] = useState(0);
  const [neonConfigured, setNeonConfigured] = useState(false);
  const [envAuthEnabled, setEnvAuthEnabled] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AuthenticatedAdminInfo | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [draft, setDraft] = useState<StudioContent>(() => loadStudioContent());
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [autoLockInput, setAutoLockInput] = useState(30);
  const [securityMsg, setSecurityMsg] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const enquiries = useEnquiries();

  const newEnquiryCount = enquiries.filter((e) => e.status === "new").length;
  const videoEmbed = getVideoEmbedUrl(draft.showreel.videoUrl);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  // Check authentication status against Neon API (falls back to local PBKDF2 only if DATABASE_URL is unset)
  useEffect(() => {
    let active = true;
    setAuthChecking(true);
    setConnectionError(null);

    fetch("/api/auth/session", { credentials: "same-origin" })
      .then(async (res) => {
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error(
            "The /api/auth/session endpoint returned HTML instead of JSON."
          );
        }
        const data = (await res.json()) as {
          neonConfigured?: boolean;
          envAuthEnabled?: boolean;
          setupRequired?: boolean;
          authenticated?: boolean;
          admin?: { email: string; autoLockMinutes: number } | null;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Unable to reach Neon Postgres API.");
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        if (data.neonConfigured) {
          setNeonConfigured(true);
          setEnvAuthEnabled(Boolean(data.envAuthEnabled));
          setSetupRequired(Boolean(data.setupRequired));
          if (data.authenticated && data.admin) {
            setAdminUser({
              email: data.admin.email,
              autoLockMinutes: data.admin.autoLockMinutes,
              mode: "neon",
              envManaged: Boolean(data.envAuthEnabled),
            });
            setAutoLockInput(data.admin.autoLockMinutes);
          }
        } else {
          setNeonConfigured(false);
          const cred = loadAdminCredential();
          setSetupRequired(!cred);
          const session = loadActiveAdminSession();
          if (cred && session) {
            setAdminUser({
              email: session.email,
              autoLockMinutes: cred.autoLockMinutes,
              mode: "local",
            });
            setAutoLockInput(cred.autoLockMinutes);
          }
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Could not verify admin session with the server.";
        setConnectionError(msg);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });

    return () => {
      active = false;
    };
  }, [authCheckNonce]);

  // Load latest content & enquiries from Neon Postgres once signed in
  useEffect(() => {
    if (!adminUser || !neonConfigured) return;
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { content?: StudioContent | null } | null) => {
        if (data?.content) {
          saveStudioContent(data.content);
          setDraft(data.content);
        }
      })
      .catch(() => {});
    void fetchEnquiriesRemote();
  }, [adminUser, neonConfigured]);

  const handleLogout = async () => {
    if (neonConfigured) {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      }).catch(() => {});
    }
    destroyAdminSession();
    setAdminUser(null);
    setSecurityMsg(null);
  };

  // Inactivity auto-lock for local sessions
  useEffect(() => {
    if (!adminUser || adminUser.mode !== "local") return;
    const onActivity = () => touchAdminSession(adminUser.autoLockMinutes);
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity, { passive: true });
    const interval = window.setInterval(() => {
      if (!loadActiveAdminSession()) {
        setAdminUser(null);
      }
    }, 15_000);
    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.clearInterval(interval);
    };
  }, [adminUser]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const updateDraft = (updater: (prev: StudioContent) => StudioContent) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  const handleSavePublish = async () => {
    const { content: saved, persistedRemote } = await saveStudioContentRemote(draft);
    setDraft(saved);
    setDirty(false);
    showToast(
      persistedRemote
        ? "Saved & published to Neon Postgres."
        : "Changes saved & published locally."
    );
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMsg(null);
    if (!adminUser) return;
    const strength = evaluatePasswordStrength(newPassword);
    if (!strength.valid) {
      setSecurityMsg({
        kind: "error",
        text: "New password must be at least 8 characters.",
      });
      return;
    }

    if (adminUser.mode === "neon") {
      try {
        const res = await fetch("/api/auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({
            currentPassword,
            newPassword,
            autoLockMinutes: autoLockInput,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setSecurityMsg({
            kind: "error",
            text: data.error || "Failed to update password.",
          });
          return;
        }
        setAdminUser({ ...adminUser, autoLockMinutes: autoLockInput });
        setCurrentPassword("");
        setNewPassword("");
        setSecurityMsg({
          kind: "ok",
          text: "Password updated in Neon Postgres. Other sessions revoked.",
        });
      } catch {
        setSecurityMsg({ kind: "error", text: "Network error." });
      }
      return;
    }

    const cred = loadAdminCredential();
    if (!cred) return;
    const ok = await verifyAdminCredentials(cred.email, currentPassword, cred);
    if (!ok) {
      setSecurityMsg({ kind: "error", text: "Current password is incorrect." });
      return;
    }
    await createOrUpdateAdminCredential(cred.email, newPassword, autoLockInput);
    updateAdminAutoLock(autoLockInput);
    setAdminUser({ ...adminUser, autoLockMinutes: autoLockInput });
    setCurrentPassword("");
    setNewPassword("");
    setSecurityMsg({ kind: "ok", text: "Local admin password updated." });
  };

  const handleResetDefaults = () => {
    if (!window.confirm("Reset all studio content back to default settings?")) {
      return;
    }
    const defaults = resetStudioContent();
    setDraft(defaults);
    setDirty(false);
    showToast("Restored default site content.");
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "7th-archive-studio-content.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported studio content JSON backup.");
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StudioContent;
        if (!parsed.brand || !Array.isArray(parsed.projects)) {
          showToast("Invalid content JSON file.");
          return;
        }
        const saved = saveStudioContent(parsed);
        setDraft(saved);
        setDirty(false);
        showToast("Imported & published studio content JSON.");
      } catch {
        showToast("Could not parse JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleAddReelFrame = () => {
    const nextNum = draft.showreel.frames.length + 1;
    const pad = String(nextNum).padStart(2, "0");
    const newFrame: ShowreelFrameItem = {
      id: createId("reel"),
      label: `${pad} / ${pad}`,
      title: "NEW REEL FRAME",
      tags: "MOTION • 3D • EDIT",
      image: "/assets/images/agency_showreel_hero.jpg",
      videoUrl: "",
    };
    updateDraft((prev) => ({
      ...prev,
      showreel: {
        ...prev.showreel,
        frames: [...prev.showreel.frames, newFrame],
      },
    }));
  };

  const handleAddProject = () => {
    const newProj: AdminProjectItem = {
      id: createId("proj"),
      title: "Untitled Project",
      tags: "CONCEPT • DESIGN • MOTION",
      category: "Motion Graphics",
      image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
      videoUrl: "",
      description: "Describe the creative concept, goals, and visual outcome.",
      approach: "Outline the pacing, direction, and execution approach.",
      role: "Creative Direction & Craft",
      tools: ["Figma", "After Effects"],
      deliverables: ["Master Cut", "Interactive Concept"],
    };
    updateDraft((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
  };

  const handleAddSphereTile = () => {
    updateDraft((prev) => ({
      ...prev,
      sphereTiles: [
        ...prev.sphereTiles,
        {
          id: createId("tile"),
          title: "New Archive Tile",
          category: "Motion Graphics",
          caption: "Short caption shown when hovering or inspecting this tile.",
          image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
          accentBg: "#2A44F5",
        },
      ],
    }));
  };

  if (authChecking) {
    return (
      <div className="min-h-screen w-full bg-[#F0F1FA] text-[#0E0F14] flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em]">
        Checking admin session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminLogin
        neonConfigured={neonConfigured}
        envAuthEnabled={envAuthEnabled}
        setupRequired={setupRequired}
        connectionError={connectionError}
        onRetryConnection={() => setAuthCheckNonce((n) => n + 1)}
        onAuthenticated={(admin) => {
          setAdminUser(admin);
          setAutoLockInput(admin.autoLockMinutes);
          if (window.location.pathname === "/login") {
            window.history.replaceState({}, "", "/admin");
          }
        }}
        onBackToSite={onBackToSite}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F1FA] text-[#0E0F14] flex flex-col lg:flex-row">
      {/* Left Sidebar */}
      <aside className="lg:w-64 lg:min-h-screen bg-[#07090F] text-white shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="p-5 sm:p-6 space-y-6">
          <div className="flex items-center justify-between lg:block space-y-0 lg:space-y-1">
            <div>
              <div
                className="text-sm font-bold tracking-[0.2em] uppercase text-white"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                {draft.brand.wordmark || "7TH ARCHIVE"}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#42D4E8]">
                Studio Admin
              </div>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-xs text-white/90"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/18 text-xs text-white/85"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Site</span>
              </button>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#2A44F5] text-white"
                      : "text-white/65 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>

                  {tab.id === "enquiries" && newEnquiryCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        isActive
                          ? "bg-white text-[#2A44F5]"
                          : "bg-[#42D4E8] text-[#07090F]"
                      }`}
                    >
                      {newEnquiryCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-6 border-t border-white/10 space-y-3">
          <div className="text-[11px] font-mono text-white/65 truncate" title={adminUser.email}>
            {adminUser.email}
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/10 text-xs font-semibold text-white hover:bg-red-500/85 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out / Lock</span>
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-white/18 text-xs font-semibold text-white/90 hover:border-[#42D4E8] hover:text-[#42D4E8] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Live Site</span>
          </button>

          <p className="text-[10.5px] text-white/45 leading-relaxed">
            {neonConfigured
              ? "Synced securely with Neon Postgres."
              : "Local fallback mode. Add DATABASE_URL in .env for Neon."}
          </p>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 bg-[#F0F1FA]/92 backdrop-blur-xl border-b border-[#0E0F14]/10 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1
              className="text-xl sm:text-2xl font-bold tracking-[-0.03em] text-[#0E0F14]"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            {dirty && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#2A44F5]/12 text-[#2A44F5] font-mono text-[10px] font-semibold uppercase tracking-wider">
                Unsaved
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#0E0F14]/14 bg-white text-xs font-medium text-[#0E0F14] hover:border-[#2A44F5] hover:text-[#2A44F5] cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#0E0F14]/14 bg-white text-xs font-medium text-[#0E0F14] hover:border-[#2A44F5] hover:text-[#2A44F5] cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#0E0F14]/14 bg-white text-xs font-medium text-[#0E0F14]/75 hover:border-red-500 hover:text-red-600 cursor-pointer transition-colors"
              title="Reset defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleSavePublish}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#2A44F5] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#1F34C9] cursor-pointer transition-colors shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save &amp; Publish</span>
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="p-5 sm:p-8 max-w-6xl w-full space-y-6">
          {/* Storage Status Notice */}
          <div className="rounded-xl bg-white border border-[#0E0F14]/10 px-4 py-3 text-xs text-[#0E0F14]/70 flex flex-wrap items-center justify-between gap-2">
            <span>
              {neonConfigured ? (
                <>
                  <strong>Neon Postgres connected:</strong> content changes and
                  enquiries sync securely via server-side API &amp; HttpOnly
                  sessions.
                </>
              ) : (
                <>
                  <strong>Local mode active:</strong> protected with salted
                  PBKDF2-SHA256 in this browser. Add{" "}
                  <span className="font-mono">DATABASE_URL</span> to{" "}
                  <span className="font-mono">.env</span> (see{" "}
                  <span className="font-mono">.env.example</span>) to switch to
                  Neon Postgres.
                </>
              )}
            </span>
            <span className="font-mono text-[10.5px] text-[#0E0F14]/45">
              Last saved: {new Date(draft.updatedAt).toLocaleString()}
            </span>
          </div>

          {/* ── OVERVIEW ── */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Total Enquiries",
                    value: enquiries.length,
                    sub: `${newEnquiryCount} new unread`,
                    tab: "enquiries" as AdminTab,
                  },
                  {
                    label: "Showreel Frames",
                    value: draft.showreel.frames.length,
                    sub: draft.showreel.videoUrl ? "Video linked" : "Montage mode",
                    tab: "videos" as AdminTab,
                  },
                  {
                    label: "Project Tiles",
                    value: draft.projects.length,
                    sub: "2-column grid",
                    tab: "projects" as AdminTab,
                  },
                  {
                    label: "Sphere Tiles",
                    value: draft.sphereTiles.length,
                    sub: "3D orbit archive",
                    tab: "sphere" as AdminTab,
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="text-left rounded-2xl bg-white border border-[#0E0F14]/10 p-5 shadow-sm hover:border-[#2A44F5] transition-colors cursor-pointer space-y-2"
                  >
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#0E0F14]/50">
                      {stat.label}
                    </div>
                    <div
                      className="text-4xl font-bold tracking-[-0.04em] text-[#0E0F14]"
                      style={{ fontFamily: "var(--font-display-agency)" }}
                    >
                      {stat.value}
                    </div>
                    <div className="text-xs font-medium text-[#2A44F5]">
                      {stat.sub}
                    </div>
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-white border border-[#0E0F14]/10 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2
                    className="text-lg font-bold text-[#0E0F14]"
                    style={{ fontFamily: "var(--font-display-agency)" }}
                  >
                    Recent Form Submissions &amp; Enquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("enquiries")}
                    className="text-xs font-semibold text-[#2A44F5] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>

                {enquiries.length === 0 ? (
                  <p className="text-xs text-[#0E0F14]/55">
                    No form submissions yet. Test submitting Book a Service or
                    Book a Meet on the live site to see entries appear here.
                  </p>
                ) : (
                  <div className="divide-y divide-[#0E0F14]/8">
                    {enquiries.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0E0F14] truncate">
                            {item.fullName || "Unnamed Enquiry"}{" "}
                            <span className="font-mono text-[10px] text-[#0E0F14]/45">
                              ({item.type})
                            </span>
                          </div>
                          <div className="text-[#0E0F14]/55 truncate">
                            {item.email || item.phone || item.id}
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F0F1FA] text-[#2A44F5] font-mono text-[10px] font-semibold uppercase shrink-0">
                          {item.status.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── ENQUIRIES ── */}
          {activeTab === "enquiries" && (
            <EnquiriesManager enquiries={enquiries} />
          )}

          {/* ── VIDEOS & SHOWREEL ── */}
          {activeTab === "videos" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-[#0E0F14]/10 p-6 shadow-sm space-y-5">
                <h2
                  className="text-lg font-bold text-[#0E0F14]"
                  style={{ fontFamily: "var(--font-display-agency)" }}
                >
                  Hero Showreel Card
                </h2>

                <ImageFieldPicker
                  label="Showreel Cover Image"
                  value={draft.showreel.coverImage}
                  onChange={(url) =>
                    updateDraft((prev) => ({
                      ...prev,
                      showreel: { ...prev.showreel, coverImage: url },
                    }))
                  }
                />

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#0E0F14]">
                    Video URL (optional — YouTube, Vimeo, or direct .mp4)
                  </label>
                  <input
                    type="text"
                    value={draft.showreel.videoUrl}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        showreel: { ...prev.showreel, videoUrl: e.target.value },
                      }))
                    }
                    placeholder="https://youtube.com/watch?v=... or https://.../showreel.mp4"
                    className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2.5 text-xs font-mono text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                  />
                  {videoEmbed.kind === "iframe" && (
                    <div className="mt-2 aspect-video max-w-md rounded-xl overflow-hidden border border-[#0E0F14]/10">
                      <iframe
                        src={videoEmbed.src.replace("autoplay=1", "autoplay=0")}
                        title="Showreel video preview"
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  )}
                  {videoEmbed.kind === "direct" && (
                    <video
                      src={videoEmbed.src}
                      controls
                      className="mt-2 max-w-md w-full rounded-xl border border-[#0E0F14]/10"
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0E0F14] mb-1.5">
                      Bottom Left Meta Caption
                    </label>
                    <input
                      type="text"
                      value={draft.showreel.metaLeft}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          showreel: { ...prev.showreel, metaLeft: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0E0F14] mb-1.5">
                      Bottom Right Meta Caption
                    </label>
                    <input
                      type="text"
                      value={draft.showreel.metaRight}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          showreel: { ...prev.showreel, metaRight: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Showreel Montage Frames */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2
                    className="text-lg font-bold text-[#0E0F14]"
                    style={{ fontFamily: "var(--font-display-agency)" }}
                  >
                    Showreel Montage Frames ({draft.showreel.frames.length})
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddReelFrame}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0E0F14] text-white text-xs font-semibold hover:bg-[#2A44F5] cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Frame</span>
                  </button>
                </div>

                {draft.showreel.frames.map((frame, idx) => (
                  <div
                    key={frame.id}
                    className="rounded-2xl bg-white border border-[#0E0F14]/10 p-5 shadow-sm space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[#0E0F14]/8 pb-3">
                      <span className="font-mono text-xs font-semibold text-[#2A44F5]">
                        Frame {idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              showreel: {
                                ...prev.showreel,
                                frames: moveItem(prev.showreel.frames, idx, -1),
                              },
                            }))
                          }
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg border border-[#0E0F14]/12 disabled:opacity-30 cursor-pointer"
                          aria-label="Move frame up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              showreel: {
                                ...prev.showreel,
                                frames: moveItem(prev.showreel.frames, idx, 1),
                              },
                            }))
                          }
                          disabled={idx === draft.showreel.frames.length - 1}
                          className="p-1.5 rounded-lg border border-[#0E0F14]/12 disabled:opacity-30 cursor-pointer"
                          aria-label="Move frame down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              showreel: {
                                ...prev.showreel,
                                frames: prev.showreel.frames.filter(
                                  (f) => f.id !== frame.id
                                ),
                              },
                            }))
                          }
                          className="p-1.5 rounded-lg border border-[#0E0F14]/12 text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Delete frame"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={frame.title}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            showreel: {
                              ...prev.showreel,
                              frames: prev.showreel.frames.map((f) =>
                                f.id === frame.id
                                  ? { ...f, title: e.target.value }
                                  : f
                              ),
                            },
                          }))
                        }
                        placeholder="Frame title"
                        className="rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs font-semibold text-[#0E0F14]"
                      />
                      <input
                        type="text"
                        value={frame.tags}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            showreel: {
                              ...prev.showreel,
                              frames: prev.showreel.frames.map((f) =>
                                f.id === frame.id
                                  ? { ...f, tags: e.target.value }
                                  : f
                              ),
                            },
                          }))
                        }
                        placeholder="TAGS • HERE"
                        className="rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs font-mono text-[#0E0F14]"
                      />
                      <input
                        type="text"
                        value={frame.label}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            showreel: {
                              ...prev.showreel,
                              frames: prev.showreel.frames.map((f) =>
                                f.id === frame.id
                                  ? { ...f, label: e.target.value }
                                  : f
                              ),
                            },
                          }))
                        }
                        placeholder="01 / 05"
                        className="rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs font-mono text-[#0E0F14]"
                      />
                    </div>

                    <ImageFieldPicker
                      label="Frame Thumbnail"
                      value={frame.image}
                      onChange={(url) =>
                        updateDraft((prev) => ({
                          ...prev,
                          showreel: {
                            ...prev.showreel,
                            frames: prev.showreel.frames.map((f) =>
                              f.id === frame.id ? { ...f, image: url } : f
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PROJECT TILES ── */}
          {activeTab === "projects" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[#0E0F14]/65">
                  Control every card in the 2-column Featured Projects grid.
                </p>
                <button
                  type="button"
                  onClick={handleAddProject}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0E0F14] text-white text-xs font-semibold hover:bg-[#2A44F5] cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Project Tile</span>
                </button>
              </div>

              {draft.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="rounded-2xl bg-white border border-[#0E0F14]/10 p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#0E0F14]/8 pb-3">
                    <span className="font-mono text-xs font-semibold text-[#2A44F5]">
                      Tile {String(idx + 1).padStart(2, "0")} — {proj.title}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: moveItem(prev.projects, idx, -1),
                          }))
                        }
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg border border-[#0E0F14]/12 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: moveItem(prev.projects, idx, 1),
                          }))
                        }
                        disabled={idx === draft.projects.length - 1}
                        className="p-1.5 rounded-lg border border-[#0E0F14]/12 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.filter((p) => p.id !== proj.id),
                          }))
                        }
                        className="p-1.5 rounded-lg border border-[#0E0F14]/12 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, title: e.target.value }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Category
                      </label>
                      <select
                        value={proj.category}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, category: e.target.value }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14]"
                      >
                        {[
                          "Web Design",
                          "Motion Graphics",
                          "Video Editing",
                          "Reel Editing",
                          "Typography",
                          "Content Creation",
                        ].map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Micro-Tags
                      </label>
                      <input
                        type="text"
                        value={proj.tags}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, tags: e.target.value }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs font-mono text-[#0E0F14]"
                      />
                    </div>
                  </div>

                  <ImageFieldPicker
                    label="Project Cover Image"
                    value={proj.image}
                    onChange={(url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        projects: prev.projects.map((p) =>
                          p.id === proj.id ? { ...p, image: url } : p
                        ),
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, description: e.target.value }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Creative Approach
                      </label>
                      <textarea
                        rows={2}
                        value={proj.approach}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, approach: e.target.value }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Optional Video URL (mp4 / YouTube / Vimeo)
                      </label>
                      <input
                        type="text"
                        value={proj.videoUrl ?? ""}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, videoUrl: e.target.value }
                                : p
                            ),
                          }))
                        }
                        placeholder="https://..."
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs font-mono text-[#0E0F14]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        Tools (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={proj.tools.join(", ")}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? {
                                    ...p,
                                    tools: e.target.value
                                      .split(",")
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : p
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── SPHERE TILES ── */}
          {activeTab === "sphere" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[#0E0F14]/65">
                  Edit, add, or remove tiles rotating on the 3D Archive Sphere.
                </p>
                <button
                  type="button"
                  onClick={handleAddSphereTile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0E0F14] text-white text-xs font-semibold hover:bg-[#2A44F5] cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Sphere Tile</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {draft.sphereTiles.map((tile, idx) => (
                  <div
                    key={tile.id}
                    className="rounded-2xl bg-white border border-[#0E0F14]/10 p-5 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#2A44F5]">
                        Sphere Tile {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            sphereTiles: prev.sphereTiles.filter(
                              (t) => t.id !== tile.id
                            ),
                          }))
                        }
                        className="p-1.5 rounded-lg border border-[#0E0F14]/12 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={tile.title}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            sphereTiles: prev.sphereTiles.map((t) =>
                              t.id === tile.id
                                ? { ...t, title: e.target.value }
                                : t
                            ),
                          }))
                        }
                        placeholder="Tile title"
                        className="rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs font-semibold text-[#0E0F14]"
                      />
                      <input
                        type="text"
                        value={tile.category}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            sphereTiles: prev.sphereTiles.map((t) =>
                              t.id === tile.id
                                ? { ...t, category: e.target.value }
                                : t
                            ),
                          }))
                        }
                        placeholder="Category"
                        className="rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14]"
                      />
                    </div>

                    <input
                      type="text"
                      value={tile.caption}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          sphereTiles: prev.sphereTiles.map((t) =>
                            t.id === tile.id
                              ? { ...t, caption: e.target.value }
                              : t
                          ),
                        }))
                      }
                      placeholder="Caption"
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3 py-2 text-xs text-[#0E0F14]"
                    />

                    <ImageFieldPicker
                      label="Tile Image"
                      value={tile.image}
                      onChange={(url) =>
                        updateDraft((prev) => ({
                          ...prev,
                          sphereTiles: prev.sphereTiles.map((t) =>
                            t.id === tile.id ? { ...t, image: url } : t
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── COPY & BRAND ── */}
          {activeTab === "brand" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-[#0E0F14]/10 p-6 shadow-sm space-y-4">
                <h2
                  className="text-lg font-bold text-[#0E0F14]"
                  style={{ fontFamily: "var(--font-display-agency)" }}
                >
                  Brand &amp; Contact Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Header Wordmark
                    </label>
                    <input
                      type="text"
                      value={draft.brand.wordmark}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, wordmark: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Availability Status
                    </label>
                    <select
                      value={draft.brand.availabilityStatus}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            availabilityStatus: e.target
                              .value as StudioAvailabilityStatus,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    >
                      <option value="Open for Enquiries">
                        Open for Enquiries
                      </option>
                      <option value="Limited Availability">
                        Limited Availability
                      </option>
                      <option value="Currently Unavailable">
                        Currently Unavailable
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={draft.brand.contactEmail}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, contactEmail: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Instagram Handle
                    </label>
                    <input
                      type="text"
                      value={draft.brand.instagramHandle}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            instagramHandle: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#0E0F14]/10 p-6 shadow-sm space-y-4">
                <h2
                  className="text-lg font-bold text-[#0E0F14]"
                  style={{ fontFamily: "var(--font-display-agency)" }}
                >
                  Hero &amp; Intro Copy
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Hero Headline Line 1
                    </label>
                    <input
                      type="text"
                      value={draft.hero.headlineLine1}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, headlineLine1: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Hero Headline Line 2
                    </label>
                    <input
                      type="text"
                      value={draft.hero.headlineLine2}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, headlineLine2: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Showcase Intro Line 1
                    </label>
                    <input
                      type="text"
                      value={draft.intro.headlineLine1}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          intro: {
                            ...prev.intro,
                            headlineLine1: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Showcase Intro Line 2
                    </label>
                    <input
                      type="text"
                      value={draft.intro.headlineLine2}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          intro: {
                            ...prev.intro,
                            headlineLine2: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Showcase Intro Paragraph
                  </label>
                  <textarea
                    rows={3}
                    value={draft.intro.description}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        intro: { ...prev.intro, description: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2 text-sm text-[#0E0F14]"
                  />
                </div>
              </div>
            </div>
          )}
          {/* ── SECURITY ── */}
          {activeTab === "security" && (
            <div className="space-y-6 max-w-2xl">
              <div className="rounded-2xl bg-white border border-[#0E0F14]/10 p-6 shadow-sm space-y-5">
                <div className="space-y-1">
                  <h2
                    className="text-lg font-bold text-[#0E0F14]"
                    style={{ fontFamily: "var(--font-display-agency)" }}
                  >
                    Admin Password &amp; Session Timeout
                  </h2>
                  <p className="text-xs text-[#0E0F14]/60">
                    Signed in as{" "}
                    <span className="font-mono font-semibold text-[#0E0F14]">
                      {adminUser.email}
                    </span>{" "}
                    ({adminUser.envManaged
                      ? "Managed via .env"
                      : adminUser.mode === "neon"
                        ? "Neon Postgres"
                        : "Local PBKDF2"}).
                  </p>
                </div>

                {adminUser.envManaged ? (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#F0F1FA] border border-[#0E0F14]/10 p-4 text-xs text-[#0E0F14]/75 leading-relaxed">
                      Your admin ID and password are loaded directly from server{" "}
                      <span className="font-mono font-semibold">.env</span> variables
                      (<span className="font-mono">ADMIN_EMAIL</span> and{" "}
                      <span className="font-mono">ADMIN_PASSWORD</span>) and are never
                      exposed to the browser bundle. To change them, update{" "}
                      <span className="font-mono">.env</span> and restart the server.
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="px-5 py-2.5 rounded-full border border-[#0E0F14]/18 text-xs font-semibold text-[#0E0F14] hover:border-red-500 hover:text-red-600 cursor-pointer transition-colors"
                    >
                      Sign Out Now
                    </button>
                  </div>
                ) : (
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2.5 text-sm text-[#0E0F14]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        New Password (min 8 chars)
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2.5 text-sm text-[#0E0F14]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Auto-Lock Timeout
                      </label>
                      <select
                        value={autoLockInput}
                        onChange={(e) => setAutoLockInput(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA]/55 px-3.5 py-2.5 text-sm text-[#0E0F14]"
                      >
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                        <option value={60}>60 minutes</option>
                        <option value={120}>2 hours</option>
                      </select>
                    </div>
                  </div>

                  {securityMsg && (
                    <div
                      className={`rounded-xl px-3.5 py-2.5 text-xs font-medium border ${
                        securityMsg.kind === "ok"
                          ? "bg-emerald-500/10 text-emerald-800 border-emerald-500/25"
                          : "bg-red-500/10 text-red-700 border-red-500/25"
                      }`}
                    >
                      {securityMsg.text}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-full bg-[#2A44F5] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#1F34C9] cursor-pointer transition-colors"
                    >
                      Update Security Settings
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="px-5 py-2.5 rounded-full border border-[#0E0F14]/18 text-xs font-semibold text-[#0E0F14] hover:border-red-500 hover:text-red-600 cursor-pointer transition-colors"
                    >
                      Sign Out Now
                    </button>
                  </div>
                </form>
                )}
              </div>

              {adminUser.mode === "local" && (
                <div className="rounded-2xl bg-white border border-red-500/20 p-6 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-red-700">
                    Reset Local Admin Account
                  </h3>
                  <p className="text-xs text-[#0E0F14]/65 leading-relaxed">
                    Removes the locally stored admin email and hashed password so
                    you can run first-time setup again. Your published content and
                    enquiries are not deleted.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !window.confirm(
                          "Clear local admin credentials and return to setup?"
                        )
                      ) {
                        return;
                      }
                      clearAdminCredential();
                      setSetupRequired(true);
                      setAdminUser(null);
                    }}
                    className="px-4 py-2 rounded-full border border-red-500/40 text-xs font-semibold text-red-700 hover:bg-red-500 hover:text-white cursor-pointer transition-colors"
                  >
                    Reset Local Credentials
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-[#07090F] text-white text-xs font-semibold shadow-2xl flex items-center gap-2 border border-white/15"
        >
          <Check className="w-4 h-4 text-[#42D4E8]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
