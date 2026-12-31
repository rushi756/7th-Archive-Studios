"use client";

import type { SkillChapterData } from "@/src/data/portfolioData";

interface SkillChapterIntroProps {
  chapter: SkillChapterData;
  onJumpToShowcase?: () => void;
}

export function SkillChapterIntro({ chapter }: SkillChapterIntroProps) {
  const isDarkAccent = chapter.accentBg === "#171613" || chapter.accentBg === "#263D73";

  return (
    <div
      className="h-full rounded-lg p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden"
      style={{
        backgroundColor: chapter.accentBg,
        color: chapter.accentText,
      }}
    >
      {/* Subtle halftone dot ornament matching the video's bold interior spreads */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 w-36 h-36 opacity-15"
        style={{
          backgroundImage: `radial-gradient(${chapter.accentText} 1.5px, transparent 1.5px)`,
          backgroundSize: "10px 10px",
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-3 text-[9.5px] font-mono uppercase tracking-[0.18em] opacity-80">
        <span className="shrink-0">Chapter {chapter.number}</span>
        <span className="text-right truncate">{chapter.subtitle}</span>
      </div>

      <div className="relative z-10 my-auto py-2 space-y-2.5">
        <div
          className="text-5xl sm:text-6xl font-bold leading-none tracking-tighter tabular-nums opacity-95"
          style={{ fontFamily: "var(--font-serif-editorial)" }}
        >
          {chapter.number}
        </div>
        <h2
          className="text-2xl sm:text-3xl font-medium leading-[1.05]"
          style={{ fontFamily: "var(--font-serif-editorial)" }}
        >
          {chapter.title}
        </h2>
        <p className="text-xs sm:text-[13px] opacity-88 leading-relaxed font-medium">
          {chapter.introHeading}
        </p>
        <p className="text-[11px] sm:text-xs opacity-78 leading-relaxed">
          {chapter.introBody}
        </p>
      </div>

      <div
        className={`relative z-10 border-t pt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] leading-tight ${
          isDarkAccent ? "border-white/20" : "border-[#171613]/20"
        }`}
      >
        {chapter.pillars.map((pillar, i) => (
          <div key={pillar} className="flex items-baseline gap-1.5">
            <span className="font-mono text-[9px] opacity-65 tabular-nums shrink-0">
              0{i + 1}
            </span>
            <span className="font-medium leading-tight">{pillar}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
