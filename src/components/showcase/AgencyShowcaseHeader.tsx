"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";

interface AgencyShowcaseHeaderProps {
  visible: boolean;
  darkMode: boolean;
  wordmark?: string;
  contactEmail?: string;
  instagramHandle?: string;
  instagramUrl?: string;
  onNavigateBook: (type: "service" | "meeting") => void;
  onNavigateAdmin?: () => void;
  onScrollToSection: (sectionId: string) => void;
}

const MENU_ITEMS = [
  { label: "Intro", target: "agency-intro", index: "01" },
  { label: "Showreel", target: "agency-showreel", index: "02" },
  { label: "Selected Work", target: "agency-projects", index: "03" },
  { label: "Our Process", target: "process", index: "04" },
  { label: "FAQ", target: "faq", index: "05" },
  { label: "Archive Sphere", target: "closing-sphere", index: "06" },
] as const;

export function AgencyShowcaseHeader({
  visible,
  darkMode,
  wordmark = "7TH ARCHIVE",
  contactEmail = AGENCY_CONFIG.contact.email,
  instagramHandle = AGENCY_CONFIG.contact.instagramHandle,
  instagramUrl = AGENCY_CONFIG.contact.instagramUrl,
  onNavigateBook,
  onNavigateAdmin,
  onScrollToSection,
}: AgencyShowcaseHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        masterGainRef.current = null;
      }
    };
  }, []);

  const toggleAmbientSound = async () => {
    if (typeof window === "undefined") return;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = 0.0;

        // Warm, ultra-subtle deep ambient pad chord (C2 + G2 + D3)
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 280;
        filter.Q.value = 0.8;

        const freqs = [65.41, 98.0, 146.83];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = idx === 2 ? "triangle" : "sine";
          osc.frequency.value = freq;
          oscGain.gain.value = idx === 0 ? 0.34 : 0.16;
          osc.connect(oscGain);
          oscGain.connect(filter);
          osc.start();
        });

        filter.connect(master);
        master.connect(ctx.destination);

        audioCtxRef.current = ctx;
        masterGainRef.current = master;
      }

      const ctx = audioCtxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const next = !soundOn;
      setSoundOn(next);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(next ? 0.065 : 0.0, ctx.currentTime, 0.35);
    } catch {
      setSoundOn(false);
    }
  };

  const handleMenuNavigate = (target: string) => {
    setMenuOpen(false);
    requestAnimationFrame(() => {
      onScrollToSection(target);
    });
  };

  const isDark = darkMode || menuOpen;

  return (
    <>
      <header
        aria-label="Creative Agency Fixed Navigation"
        className={`fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 lg:px-12 py-4 sm:py-5 transition-all duration-500 ${
          visible || menuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
          {/* Minimal Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleMenuNavigate("agency-intro")}
            className={`text-sm sm:text-[15px] font-bold tracking-[0.22em] uppercase transition-colors duration-500 cursor-pointer whitespace-nowrap ${
              isDark
                ? "text-white hover:text-[#42D4E8]"
                : "text-[#0E0F14] hover:text-[#2A44F5]"
            }`}
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            {wordmark}
          </button>

          {/* Right Controls: Equalizer Sound Button, LET'S TALK •, MENU •• */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Circular Sound / Equalizer Toggle */}
            <button
              type="button"
              onClick={toggleAmbientSound}
              aria-label={soundOn ? "Mute ambient sound" : "Enable ambient sound"}
              aria-pressed={soundOn}
              title={soundOn ? "Sound On" : "Sound Off"}
              className={`group w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border transition-all duration-500 cursor-pointer backdrop-blur-md ${
                isDark
                  ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#0E0F14]/15 bg-white/75 text-[#0E0F14] hover:bg-white"
              }`}
            >
              <span className="flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
                {[0.55, 1, 0.72, 0.45].map((h, i) => (
                  <span
                    key={i}
                    className={`w-[2px] rounded-full transition-colors duration-500 ${
                      isDark ? "bg-white" : "bg-[#0E0F14]"
                    }`}
                    style={{
                      height: soundOn ? "100%" : `${Math.round(h * 60)}%`,
                      animation: soundOn
                        ? `eqBarBounce ${0.62 + i * 0.14}s ease-in-out infinite alternate`
                        : "none",
                      animationDelay: `${i * 0.1}s`,
                      transformOrigin: "bottom",
                    }}
                  />
                ))}
              </span>
            </button>

            {/* Dark Pill Button: LET'S TALK • */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigateBook("meeting");
              }}
              className={`h-10 sm:h-11 px-4 sm:px-5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2.5 transition-all duration-500 cursor-pointer whitespace-nowrap ${
                isDark
                  ? "bg-white text-[#0E0F14] hover:bg-[#42D4E8]"
                  : "bg-[#0E0F14] text-white hover:bg-[#2A44F5]"
              }`}
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              <span>Let&apos;s Talk</span>
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-500 ${
                  isDark ? "bg-[#0E0F14]" : "bg-white"
                }`}
              />
            </button>

            {/* Light Gray Pill Button: MENU •• */}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="agency-overlay-menu"
              className={`h-10 sm:h-11 px-4 sm:px-5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-all duration-500 cursor-pointer backdrop-blur-md whitespace-nowrap ${
                menuOpen
                  ? "bg-white text-[#0E0F14]"
                  : isDark
                    ? "bg-white/15 text-white border border-white/20 hover:bg-white/25"
                    : "bg-[#E2E4F2]/90 text-[#0E0F14] border border-[#0E0F14]/10 hover:bg-[#D5D8EC]"
              }`}
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              <span>{menuOpen ? "Close" : "Menu"}</span>
              {menuOpen ? (
                <X className="w-3.5 h-3.5" />
              ) : (
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isDark ? "bg-white" : "bg-[#0E0F14]"
                    }`}
                  />
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isDark ? "bg-white" : "bg-[#0E0F14]"
                    }`}
                  />
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Overlay Menu */}
      <div
        id="agency-overlay-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site Navigation Menu"
        className={`fixed inset-0 z-40 bg-[#05060A]/96 backdrop-blur-2xl text-white transition-all duration-500 flex flex-col justify-between px-6 sm:px-12 lg:px-16 pt-28 pb-10 ${
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <nav className="max-w-[1600px] w-full mx-auto flex-1 flex flex-col justify-center">
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {MENU_ITEMS.map((item) => (
              <li key={item.target}>
                <button
                  type="button"
                  onClick={() => handleMenuNavigate(item.target)}
                  className="group w-full py-3.5 sm:py-5 flex items-baseline justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="flex items-baseline gap-4 sm:gap-7">
                    <span className="font-mono text-xs text-white/40 group-hover:text-[#42D4E8] transition-colors">
                      {item.index}
                    </span>
                    <span
                      className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.035em] text-white/90 group-hover:text-white group-hover:translate-x-3 transition-all duration-300"
                      style={{ fontFamily: "var(--font-display-agency)" }}
                    >
                      {item.label}
                    </span>
                  </span>
                  <ArrowUpRight className="w-6 h-6 text-white/30 group-hover:text-[#42D4E8] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-[1600px] w-full mx-auto pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigateBook("service");
              }}
              className="px-5 py-2.5 rounded-full bg-[#2A44F5] text-white font-semibold uppercase tracking-[0.12em] hover:bg-[#42D4E8] hover:text-[#0E0F14] transition-colors cursor-pointer"
            >
              Book a Service
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigateBook("meeting");
              }}
              className="px-5 py-2.5 rounded-full border border-white/25 text-white font-semibold uppercase tracking-[0.12em] hover:border-white transition-colors cursor-pointer"
            >
              Book a Meet
            </button>
            {onNavigateAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigateAdmin();
                }}
                className="px-5 py-2.5 rounded-full border border-[#42D4E8]/45 text-[#42D4E8] font-semibold uppercase tracking-[0.12em] hover:bg-[#42D4E8] hover:text-[#0E0F14] transition-colors cursor-pointer"
              >
                Admin Portal
              </button>
            )}
          </div>

          <div className="flex items-center gap-6 text-white/60 font-mono">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#42D4E8] transition-colors"
            >
              {instagramHandle}
            </a>
            <a
              href={`mailto:${contactEmail}`}
              className="hover:text-[#42D4E8] transition-colors"
            >
              {contactEmail}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
