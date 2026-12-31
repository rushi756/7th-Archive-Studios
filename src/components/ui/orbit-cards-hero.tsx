"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { ParticleAgent } from "@/src/components/ui/particle-agent";
import { useParticleInteraction } from "@/src/hooks/useParticleInteraction";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";
import { PORTFOLIO_CONFIG, type OrbitCardItem } from "@/src/data/portfolioData";
import { useStudioContent } from "@/src/lib/studioStore";

interface OrbitCardsHeroProps {
  onExplorePortfolio: () => void;
  onJumpToContact: () => void;
  onSelectChapter: (stageIndex: number) => void;
  onNavigateBook?: (type: "service" | "meeting", serviceId?: string) => void;
  onScrollToSection?: (sectionId: string) => void;
  scrollFade?: number;
}

interface CardPose {
  x: number;
  y: number;
  scale: number;
  zIndex: number;
  opacity: number;
  rotateY: number;
}

export function OrbitCardsHero({
  onExplorePortfolio,
  onJumpToContact,
  onSelectChapter,
  onNavigateBook,
  scrollFade = 0,
}: OrbitCardsHeroProps) {
  const { pointerRef, reducedMotion } = useParticleInteraction(true);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [pulseSignal, setPulseSignal] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hoveredRef = useRef<string | null>(null);
  const scrollFadeRef = useRef(scrollFade);

  useEffect(() => {
    hoveredRef.current = hoveredCard;
  }, [hoveredCard]);

  useEffect(() => {
    scrollFadeRef.current = scrollFade;
  }, [scrollFade]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Smooth orbital ring animation updating DOM transforms directly (no 60Hz React state)
  useEffect(() => {
    let angle = 14;
    let rafId = 0;
    let lastTs = performance.now();

    const applyLayout = (currentAngle: number) => {
      const stageW = stageRef.current?.clientWidth || window.innerWidth;
      const stageH = stageRef.current?.clientHeight || 460;

      // Responsive ellipse radii framing the compact central particle bust
      const isTablet = !isMobile && stageW < 1024;
      const rx = isMobile
        ? Math.min(122, Math.max(106, stageW * 0.305))
        : isTablet
          ? Math.min(300, Math.max(235, stageW * 0.36))
          : Math.min(445, Math.max(350, stageW * 0.36));
      const ry = isMobile
        ? Math.min(48, Math.max(40, stageH * 0.125))
        : isTablet
          ? 58
          : Math.min(68, Math.max(54, stageH * 0.15));
      const centerLift = isMobile
        ? Math.round(stageH * 0.16)
        : Math.round(Math.min(78, Math.max(50, stageH * 0.155)));

      const computePose = (offsetDeg: number, yShift: number): CardPose => {
        const rad = ((currentAngle + offsetDeg) * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const sinA = Math.sin(rad); // -1 = back behind bust, +1 = front of bust

        const x = cosA * rx;
        const y = centerLift + sinA * ry + yShift;
        const depthNorm = (sinA + 1) * 0.5; // 0 (back) .. 1 (front)

        const scale = isMobile
          ? 0.7 + depthNorm * 0.2
          : isTablet
            ? 0.76 + depthNorm * 0.2
            : 0.78 + depthNorm * 0.22;
        const zIndex = sinA < 0.08 ? 6 : 18;

        const bustHalfW = isMobile ? 84 : isTablet ? 116 : 148;
        const behindBust =
          sinA < 0.08 ? Math.exp(-(x * x) / (2 * bustHalfW * bustHalfW)) * 0.78 : 0;
        const opacity = Math.max(0.14, (0.55 + depthNorm * 0.45) * (1 - behindBust));
        const rotateY = -cosA * 14;

        return { x, y, scale, zIndex, opacity, rotateY };
      };

      PORTFOLIO_CONFIG.orbitCards.forEach((card: OrbitCardItem) => {
        const el = cardRefs.current[card.id];
        if (!el) return;
        const shiftFactor = isMobile ? 0.35 : 0.65;
        const pose = computePose(card.angleOffset, card.yOffset * shiftFactor);
        const isHovered = hoveredRef.current === card.id;
        const boost = isHovered ? 1.07 : 1;
        el.style.transform = `perspective(1200px) translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(
          1
        )}px, 0px) scale(${(pose.scale * boost).toFixed(3)}) rotateY(${pose.rotateY.toFixed(
          1
        )}deg)`;
        el.style.zIndex = String(isHovered ? 24 : pose.zIndex);
        el.style.opacity = String(isHovered ? 1 : pose.opacity.toFixed(2));
      });
    };

    applyLayout(angle);
    if (reducedMotion) {
      const onResize = () => applyLayout(angle);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    let isSoftwareEnv = false;
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!gl) {
        isSoftwareEnv = true;
      } else {
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        isSoftwareEnv = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }
    } catch {
      isSoftwareEnv = false;
    }

    let timerId: number | null = null;
    const loop = (now: number) => {
      if (document.hidden || scrollFadeRef.current >= 0.95) {
        lastTs = now;
        timerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(loop);
        }, 250);
        return;
      }
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;
      // Slow down smoothly while user inspects a card
      const speed = hoveredRef.current ? 3.0 : 9.5;
      angle = (angle + dt * speed) % 360;
      applyLayout(angle);
      if (isSoftwareEnv) {
        timerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(loop);
        }, 65);
      } else {
        rafId = requestAnimationFrame(loop);
      }
    };

    if (isSoftwareEnv) {
      timerId = window.setTimeout(() => {
        rafId = requestAnimationFrame(loop);
      }, 65);
    } else {
      rafId = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [isMobile, reducedMotion]);

  const { hero } = PORTFOLIO_CONFIG;
  const studioContent = useStudioContent();

  return (
    <section
      id="orbit-hero"
      aria-label="7TH ARCHIVE STUDIOS Creative Agency Hero"
      className="relative min-h-[100dvh] md:h-[100dvh] md:min-h-[760px] w-full overflow-hidden bg-[#F0F1FA] text-[#0E0F14] flex flex-col justify-between pt-5 pb-4 md:pt-6 md:pb-5 px-5 sm:px-8 lg:px-14"
    >
      {/* Subtle cool radial atmosphere spanning the whole hero with zero box edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 48% at 50% 60%, rgba(255, 255, 255, 0.72) 0%, rgba(42, 68, 245, 0.04) 45%, rgba(240, 241, 250, 0) 75%)",
        }}
      />

      {/* Top Row: Clean agency identity anchor + concise single-row nav + rotating seal */}
      <header className="relative z-20 max-w-7xl mx-auto w-full flex items-center justify-between gap-3">
        <div
          className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-[#0E0F14] leading-snug whitespace-nowrap shrink-0"
          style={{ fontFamily: "var(--font-display-agency)" }}
        >
          {studioContent.brand.wordmark || AGENCY_CONFIG.nameUpper}
        </div>

        <nav
          aria-label="Primary agency navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-xs font-medium text-[#0E0F14]/72"
        >
          <button
            type="button"
            onClick={onExplorePortfolio}
            className="hover:text-[#2A44F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            {AGENCY_CONFIG.navigation.workLabel}
          </button>
          <button
            type="button"
            onClick={() => onSelectChapter(2)}
            className="hover:text-[#2A44F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            {AGENCY_CONFIG.navigation.servicesLabel}
          </button>
          {onNavigateBook && (
            <>
              <button
                type="button"
                onClick={() => onNavigateBook("service")}
                className="hover:text-[#2A44F5] transition-colors cursor-pointer whitespace-nowrap"
              >
                {AGENCY_CONFIG.navigation.bookServiceLabel}
              </button>
              <button
                type="button"
                onClick={() => onNavigateBook("meeting")}
                className="px-4 py-1.5 rounded-full bg-[#0E0F14] text-white hover:bg-[#2A44F5] transition-colors cursor-pointer whitespace-nowrap"
              >
                {AGENCY_CONFIG.navigation.bookMeetLabel}
              </button>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {onNavigateBook && (
            <button
              type="button"
              onClick={() => onNavigateBook("meeting")}
              className="md:hidden px-3 py-1.5 rounded-full bg-[#0E0F14] text-white text-[10.5px] font-medium hover:bg-[#2A44F5] transition-colors cursor-pointer whitespace-nowrap"
            >
              {AGENCY_CONFIG.navigation.bookMeetLabel}
            </button>
          )}

          {/* Circular rotating badge matching Orbit Hero top-right */}
          <button
            type="button"
            onClick={() => setPulseSignal((s) => s + 1)}
            title="Pulse particle field"
            aria-label="7TH ARCHIVE STUDIOS rotating seal — click to ripple particle sculpture"
            className="group relative w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 shrink-0 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#2A44F5] cursor-pointer"
          >
            <svg
              viewBox="0 0 120 120"
              className="w-full h-full animate-badge-spin text-[#0E0F14]/70 group-hover:text-[#2A44F5] transition-colors"
            >
              <defs>
                <path
                  id="heroStampCircle"
                  d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                />
              </defs>
              <text
                fill="currentColor"
                fontSize="7.5"
                fontWeight="600"
                letterSpacing="1.65"
                className="uppercase"
              >
                <textPath href="#heroStampCircle" startOffset="0%">
                  {hero.badgeText}
                </textPath>
              </text>
            </svg>
            <Sparkles
              className="w-4 h-4 text-[#0E0F14] group-hover:text-[#2A44F5] transition-colors absolute"
              strokeWidth={1.6}
            />
          </button>
        </div>
      </header>

      {/* Greeting + Geometric Agency Headline + Dual CTAs */}
      <div className="relative z-20 max-w-4xl mx-auto text-center mt-1 md:-mt-2">
        <div className="mb-2 flex flex-wrap items-center justify-center gap-3">
          <span className="text-[10.5px] font-mono uppercase tracking-[0.26em] text-[#2A44F5] font-semibold">
            {hero.greeting}
          </span>
        </div>

        <h1
          className="text-[#0E0F14] tracking-[-0.04em] leading-[0.94] text-[clamp(2.55rem,5.4vw,4.85rem)] font-bold"
          style={{ fontFamily: "var(--font-display-agency)", textWrap: "balance" }}
        >
          <span className="block">{studioContent.hero.headlineLine1}</span>
          <span className="block font-medium text-[#2A44F5] mt-0.5">
            {studioContent.hero.headlineLine2}
          </span>
        </h1>

        <p className="mt-2.5 md:mt-3 max-w-2xl mx-auto text-sm sm:text-[15px] text-[#0E0F14]/68 leading-relaxed">
          {studioContent.hero.supportingText}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onExplorePortfolio}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0E0F14] text-white text-sm font-medium tracking-tight shadow-[0_10px_28px_rgba(14,15,20,0.16)] hover:bg-[#2A44F5] transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#2A44F5]"
          >
            <span>{hero.primaryCta}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onNavigateBook ? () => onNavigateBook("meeting") : onJumpToContact}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#0E0F14] border border-[#0E0F14]/12 text-sm font-medium tracking-tight shadow-sm hover:border-[#2A44F5] hover:text-[#2A44F5] transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#2A44F5]"
          >
            <span className="w-5 h-5 rounded-full bg-[#0E0F14] text-white inline-flex items-center justify-center">
              <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
            </span>
            <span>{hero.secondaryCta}</span>
          </button>
        </div>
      </div>

      {/* Central Particle-Human + Revolving 3D Orbital Cards + Corner Connector Cards */}
      <div
        ref={stageRef}
        className="relative z-10 max-w-7xl mx-auto w-full flex-1 min-h-[380px] md:min-h-[410px] md:max-h-[540px] flex items-center justify-center my-auto"
      >
        {/* Delicate curved bezier connector lines (desktop) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 480"
          preserveAspectRatio="none"
          className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0"
          fill="none"
        >
          <path
            d="M 165 155 C 215 275, 330 265, 445 315"
            stroke="rgba(42,68,245,0.18)"
            strokeWidth="1.2"
          />
          <path
            d="M 1035 190 C 985 295, 870 285, 755 325"
            stroke="rgba(42,68,245,0.18)"
            strokeWidth="1.2"
          />
        </svg>

        {/* Left Tilted Floating Hero Card */}
        <div
          className="hidden lg:block absolute left-2 xl:left-6 top-[10%] w-56 rounded-2xl bg-white/92 backdrop-blur-md border border-[#0E0F14]/10 p-5 shadow-[0_22px_50px_rgba(24,30,68,0.08)] -rotate-6 z-20 animate-gentle-float"
        >
          <div className="flex items-center gap-1.5 mb-3 text-[#0E0F14]/75">
            <span className="w-0.5 h-2.5 bg-current rounded-full" />
            <span className="w-0.5 h-4 bg-[#2A44F5] rounded-full" />
            <span className="w-0.5 h-3 bg-current rounded-full" />
            <span className="w-0.5 h-1.5 bg-[#42D4E8] rounded-full" />
          </div>
          <p className="font-semibold text-[15px] leading-snug text-[#0E0F14]">
            {hero.leftCornerCard.title}
          </p>
          <p className="mt-1.5 text-xs text-[#0E0F14]/60 leading-relaxed">
            {hero.leftCornerCard.description}
          </p>
        </div>

        {/* Right Tilted Floating Hero Card */}
        <div
          className="hidden lg:block absolute right-2 xl:right-6 top-[14%] w-56 rounded-2xl bg-white/92 backdrop-blur-md border border-[#0E0F14]/10 p-5 shadow-[0_22px_50px_rgba(24,30,68,0.08)] rotate-6 z-20 animate-gentle-float"
          style={{ animationDelay: "1.4s" }}
        >
          <div className="flex items-center -space-x-2 mb-3">
            {PORTFOLIO_CONFIG.chapters.slice(0, 3).map((ch) => (
              <img
                key={ch.id}
                src={ch.showcase.mediaImage}
                alt={ch.title}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border-2 border-white"
              />
            ))}
            <span className="w-7 h-7 rounded-full bg-[#2A44F5] text-white text-[10px] font-medium flex items-center justify-center border-2 border-white">
              +5
            </span>
          </div>
          <p className="font-semibold text-[15px] leading-snug text-[#0E0F14]">
            {hero.rightCornerCard.title}
          </p>
          <p className="mt-1.5 text-xs text-[#0E0F14]/60 leading-relaxed">
            {hero.rightCornerCard.description}
          </p>
        </div>

        {/* Central Obsidian Particle Human Sculpture */}
        <div className="relative z-10 w-[290px] sm:w-[385px] md:w-[445px] lg:w-[485px] h-[300px] sm:h-[365px] md:h-[415px] lg:h-[445px] max-h-full flex items-center justify-center mt-2">
          <ParticleAgent
            state={hoveredCard ? "listening" : "idle"}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
            pulseSignal={pulseSignal}
            scrollFade={scrollFade}
            className="w-full h-full"
          />
        </div>

        {/* 3D Revolving Orbital Cards Stage */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Interactive Skill Orbit Cards */}
          {PORTFOLIO_CONFIG.orbitCards.map((card) => (
            <button
              key={card.id}
              ref={(el) => {
                cardRefs.current[card.id] = el;
              }}
              type="button"
              onClick={() => onSelectChapter(card.chapterStageIndex)}
              onMouseEnter={() => setHoveredCard(card.id)}
              onMouseLeave={() => setHoveredCard(null)}
              aria-label={`Explore ${card.label} projects`}
              className="pointer-events-auto absolute w-[122px] sm:w-[178px] lg:w-[196px] rounded-xl bg-white/94 backdrop-blur-md border border-[#0E0F14]/10 p-1.5 sm:p-2.5 text-left shadow-[0_14px_34px_rgba(24,30,68,0.09)] hover:border-[#2A44F5] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2A44F5]"
              style={{ willChange: "transform, opacity" }}
            >
              <div className="flex items-center gap-2 sm:gap-2.5">
                {card.previewImage ? (
                  <img
                    src={card.previewImage}
                    alt={card.label}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg object-cover shrink-0 border border-[#0E0F14]/10"
                  />
                ) : (
                  <div
                    className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg shrink-0 flex items-center justify-center text-white text-[10px] font-mono font-semibold"
                    style={{ backgroundColor: card.accentColor }}
                  >
                    IG
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[8.5px] sm:text-[9.5px] font-medium uppercase tracking-wider text-[#2A44F5] truncate">
                    {card.category}
                  </div>
                  <div className="text-[10.5px] sm:text-[12.5px] font-semibold text-[#0E0F14] leading-tight truncate">
                    {card.label}
                  </div>
                  <div className="hidden sm:block text-[10px] text-[#0E0F14]/58 truncate mt-0.5">
                    {card.sublabel}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Row: Left discipline preview strip + Right editorial note + scroll cue */}
      <div className="relative z-20 max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-[#0E0F14]/8">
        <div className="flex items-center gap-3">
          <div className="flex items-center -space-x-1.5">
            <span className="w-5 h-5 rounded-full bg-[#0E0F14] border border-[#F0F1FA]" />
            <span className="w-5 h-5 rounded-full bg-[#2A44F5] border border-[#F0F1FA]" />
            <span className="w-5 h-5 rounded-full bg-[#42D4E8] border border-[#F0F1FA]" />
            <span className="w-5 h-5 rounded-full bg-[#C7CBE6] border border-[#F0F1FA]" />
          </div>
          <span className="text-xs text-[#0E0F14]/65">{hero.bottomLeftCaption}</span>
        </div>

        <button
          type="button"
          onClick={onExplorePortfolio}
          className="text-xs font-medium text-[#0E0F14]/72 hover:text-[#2A44F5] transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Scroll down to explore the studio showcase</span>
          <span aria-hidden="true">↓</span>
        </button>

        <div className="hidden md:flex items-center gap-3 text-xs text-[#0E0F14]/65">
          <span className="w-6 h-px bg-[#0E0F14]/20" />
          <Sparkles className="w-3.5 h-3.5 text-[#2A44F5]" />
          <span>{hero.bottomRightCaption}</span>
        </div>
      </div>
    </section>
  );
}
