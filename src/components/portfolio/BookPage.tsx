"use client";

import { Instagram } from "lucide-react";
import { PORTFOLIO_CONFIG, type SkillChapterData } from "@/src/data/portfolioData";
import { SkillChapterIntro } from "@/src/components/portfolio/SkillChapter";
import { ProjectShowcase } from "@/src/components/portfolio/ProjectShowcase";
import { ContactLeftPage, ContactRightPage } from "@/src/components/portfolio/ContactSection";
import { OurServicesSpread } from "@/src/components/portfolio/OurServicesSpread";
import { LeafShadowLayer } from "@/src/components/portfolio/LeafShadowLayer";

interface BookPageProps {
  spreadIndex: number;
  side: "left" | "right";
  onJumpToStage: (stageIndex: number) => void;
  onInspectChapter: (chapter: SkillChapterData) => void;
  onOpenExpandedVideo?: (chapter: SkillChapterData) => void;
  onNavigateBook?: (type?: "service" | "meeting", serviceId?: string) => void;
  hideLeafShadow?: boolean;
  isVideoExpanded?: boolean;
  onVideoExpandChange?: (expanded: boolean) => void;
}

function PageHeaderFooter({
  pageNumber,
  sectionLabel,
  side,
  hideLeafShadow = false,
  dimLeafShadow = false,
  children,
}: {
  pageNumber: string;
  sectionLabel: string;
  side: "left" | "right";
  hideLeafShadow?: boolean;
  dimLeafShadow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="paper-surface relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-hidden select-none text-[#171613]">
      {/* Subtle spine gutter shadow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-7 z-20 ${
          side === "left"
            ? "right-0 bg-gradient-to-l from-[#171613]/[0.09] via-[#171613]/[0.03] to-transparent"
            : "left-0 bg-gradient-to-r from-[#171613]/[0.09] via-[#171613]/[0.03] to-transparent"
        }`}
      />

      {/* Top Micro Meta */}
      <div className="relative z-10 flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.2em] text-[#171613]/45 pb-2 border-b border-[#171613]/10">
        {side === "left" ? (
          <>
            <span className="tabular-nums">PG {pageNumber}</span>
            <span>{sectionLabel}</span>
          </>
        ) : (
          <>
            <span>{sectionLabel}</span>
            <span className="tabular-nums">PG {pageNumber}</span>
          </>
        )}
      </div>

      {/* Main Page Content */}
      <div className="relative z-10 flex-1 min-h-0 py-2.5 overflow-hidden">{children}</div>

      {/* Bottom Subtle Folio Marker */}
      <div className="relative z-10 flex items-center justify-between text-[8px] font-mono uppercase tracking-[0.18em] text-[#171613]/38 pt-1.5 border-t border-[#171613]/8">
        <span>{PORTFOLIO_CONFIG.projectName}</span>
        <span>ARCHIVE · {PORTFOLIO_CONFIG.year}</span>
      </div>

      {/* Natural Tree Leaf Shadows Projected Directly Across Open Paper */}
      {!hideLeafShadow && (
        <div
          aria-hidden="true"
          className={`pointer-events-none transition-opacity duration-300 ${
            dimLeafShadow ? "opacity-25" : "opacity-100"
          }`}
        >
          <LeafShadowLayer surface={side === "left" ? "page-left" : "page-right"} />
        </div>
      )}
    </div>
  );
}

export function BookPage({
  spreadIndex,
  side,
  onJumpToStage,
  onInspectChapter,
  onOpenExpandedVideo,
  onNavigateBook,
  hideLeafShadow = false,
  isVideoExpanded = false,
  onVideoExpandChange,
}: BookPageProps) {
  const { owner, whatICanCreate, chapters, socialMediaSection } = PORTFOLIO_CONFIG;
  const leftPg = String(spreadIndex * 2 + 1).padStart(2, "0");
  const rightPg = String(spreadIndex * 2 + 2).padStart(2, "0");

  // SPREAD 0 — ABOUT US
  if (spreadIndex === 0) {
    if (side === "left") {
      return (
        <PageHeaderFooter pageNumber={leftPg} sectionLabel="ABOUT US" side="left" hideLeafShadow={hideLeafShadow}>
          <div className="h-full flex flex-col justify-between gap-3">
            <div className="flex items-start gap-3.5 sm:gap-4">
              {/* Editorial Portrait Frame */}
              <div className="relative w-24 sm:w-28 aspect-[3/4] shrink-0 rounded-md overflow-hidden border border-[#171613]/15 bg-[#E7E0D3] shadow-sm">
                <img
                  src={owner.portraitImage}
                  alt={`${owner.name} editorial portrait`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute bottom-1 left-1 right-1 px-1 py-0.5 bg-[#171613]/75 text-[#FAF8F2] font-mono text-[7px] tracking-widest uppercase text-center rounded-[2px]">
                  {owner.passportNumber}
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
                <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#B96535]">
                  Creative Studio
                </div>
                <h2
                  className="text-lg sm:text-xl font-bold leading-tight text-[#171613] tracking-tight"
                  style={{ fontFamily: "var(--font-serif-editorial)" }}
                >
                  {owner.nameUpper}
                </h2>
                <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-[#171613]/65 leading-snug">
                  Content Creator · Video &amp; Reel Editor · Motion · Type · Web
                </p>
              </div>
            </div>

            {/* Required Exact Intro Quote */}
            <blockquote
              className="border-t border-b border-[#171613]/12 py-3 text-sm sm:text-[15px] leading-relaxed text-[#171613] font-medium"
              style={{ fontFamily: "var(--font-serif-editorial)" }}
            >
              “{owner.shortIntro}”
            </blockquote>

            {/* Portfolio Archive Index Strip */}
            <div className="space-y-1 font-mono text-[8.5px] sm:text-[9px] tracking-[0.14em] text-[#171613]/48">
              <div className="truncate">{`CREATIVE<<PORTFOLIO<<${owner.nameUpper.replace(" ", "<<")}`}</div>
              <div className="truncate">{"DISCIPLINES<<VIDEO<REELS<MOTION<TYPE<WEB<2026"}</div>
            </div>
          </div>
        </PageHeaderFooter>
      );
    }

    // Spread 0 Right — WHO WE ARE + 7TH ARCHIVE sticker
    return (
      <PageHeaderFooter pageNumber={rightPg} sectionLabel="WHO WE ARE" side="right" hideLeafShadow={hideLeafShadow}>
        <div className="h-full flex flex-col justify-between gap-3 relative">
          <div className="space-y-2">
            <h2
              className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#171613] leading-none"
              style={{ fontFamily: "var(--font-serif-editorial)" }}
            >
              ABOUT US
            </h2>
            <p className="text-[11px] sm:text-xs text-[#171613]/78 leading-relaxed">
              {owner.aboutSummary}
            </p>
          </div>

          {/* Core Disciplines Grid */}
          <div className="space-y-1.5 border-t border-[#171613]/12 pt-2.5">
            <div className="text-[9px] font-mono uppercase tracking-[0.18em] text-[#B96535]">
              Creative Disciplines
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] font-medium text-[#171613]">
              {owner.disciplines.map((item, idx) => (
                <div key={item} className="flex items-center gap-1.5 truncate">
                  <span className="font-mono text-[9px] text-[#B96535] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="truncate">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Instagram Pages Highlight + Tilted "HELLO ANSHUL" Sticker (matching video 00:02-00:03) */}
          <div className="flex items-end justify-between gap-3 pt-1">
            <div className="rounded-md border border-[#171613]/12 bg-[#F2EDE4]/70 px-3 py-2 max-w-[60%]">
              <div className="text-[8.5px] font-mono uppercase tracking-[0.18em] text-[#171613]/55">
                Social Direction
              </div>
              <div className="text-xs sm:text-[13px] font-semibold text-[#171613] mt-0.5">
                {owner.instagramPagesManaged} Instagram Pages
              </div>
              <div className="text-[10px] text-[#171613]/68 leading-snug">
                Managed with consistent visual branding
              </div>
            </div>

            {/* Tilted Red-Bordered "HELLO, WELCOME" Agency Sticker */}
            <div
              className="shrink-0 w-28 sm:w-32 rounded-md border-2 border-[#C83E2B] bg-[#FAF8F2] shadow-md -rotate-6 overflow-hidden"
              aria-label="Hello Welcome 7th Archive Studios sticker"
            >
              <div className="bg-[#C83E2B] text-[#FAF8F2] text-center py-0.5 font-mono text-[8px] font-bold tracking-[0.2em] uppercase">
                HELLO
              </div>
              <div
                className="py-2 px-1 text-center text-xs sm:text-[13px] font-bold text-[#171613] tracking-tight"
                style={{ fontFamily: "var(--font-serif-editorial)" }}
              >
                7TH ARCHIVE
              </div>
            </div>
          </div>
        </div>
      </PageHeaderFooter>
    );
  }

  // SPREAD 1 — OUR CREATIVE SKILLS / WHAT WE CREATE
  if (spreadIndex === 1) {
    if (side === "left") {
      return (
        <PageHeaderFooter pageNumber={leftPg} sectionLabel="INDEX" side="left" hideLeafShadow={hideLeafShadow}>
          <div className="h-full rounded-lg bg-[#E6725B] text-[#171613] p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#171613]/75">
                  Portfolio Index
                </div>
                <h2
                  className="text-xl sm:text-2xl font-bold leading-tight mt-0.5"
                  style={{ fontFamily: "var(--font-serif-editorial)" }}
                >
                  OUR CREATIVE SKILLS
                </h2>
              </div>
              <span
                className="text-4xl sm:text-5xl font-bold leading-none tabular-nums opacity-90"
                style={{ fontFamily: "var(--font-serif-editorial)" }}
              >
                05
              </span>
            </div>

            <div className="space-y-1.5 my-auto py-2">
              {chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpToStage(ch.stageIndex)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-[#FAF8F2]/25 hover:bg-[#FAF8F2]/85 transition-colors text-left cursor-pointer group"
                >
                  <span className="flex items-center gap-2 text-xs sm:text-[13px] font-semibold">
                    <span className="font-mono text-[10px] opacity-75">{ch.number}.</span>
                    <span>{ch.title}</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider opacity-70 group-hover:opacity-100">
                    Open →
                  </span>
                </button>
              ))}
            </div>

            <p className="text-[10.5px] leading-snug text-[#171613]/82 border-t border-[#171613]/15 pt-2">
              Select any chapter above or flip forward to inspect dedicated spreads for each craft.
            </p>
          </div>
        </PageHeaderFooter>
      );
    }

    // Spread 1 Right — WHAT WE CREATE
    return (
      <PageHeaderFooter pageNumber={rightPg} sectionLabel="DISCIPLINES" side="right" hideLeafShadow={hideLeafShadow}>
        <div className="h-full flex flex-col justify-between gap-3">
          <div className="rounded-lg bg-[#171613] text-[#FAF8F2] p-4 sm:p-5 space-y-2 relative overflow-hidden">
            <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#D3834E]">
              Deliverables
            </div>
            <h2
              className="text-2xl sm:text-[28px] font-bold leading-[1.02]"
              style={{ fontFamily: "var(--font-serif-editorial)" }}
            >
              WHAT WE CREATE
            </h2>
            <p className="text-[11px] text-[#FAF8F2]/72 leading-relaxed">
              End-to-end visual production from concept direction and pacing to finished digital craft.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 flex-1 content-center">
            {whatICanCreate.map((item, idx) => (
              <div
                key={item}
                className="flex items-center gap-2 px-2.5 py-2 rounded-md border border-[#171613]/12 bg-[#F2EDE4]/65"
              >
                <span className="font-mono text-[9px] font-semibold text-[#B96535] tabular-nums">
                  0{idx + 1}
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-[#171613] leading-tight">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-[#171613]/65 border-t border-[#171613]/12 pt-2">
            <span>Plus Social Media &amp; Content Systems</span>
            <button
              type="button"
              onClick={() => onJumpToStage(2)}
              className="font-semibold text-[#B96535] hover:underline cursor-pointer"
            >
              Our Services →
            </button>
          </div>
        </div>
      </PageHeaderFooter>
    );
  }

  // SPREAD 2 — OUR SERVICES (ONE REFINED SPREAD INSIDE THE BOOK)
  if (spreadIndex === 2) {
    return (
      <PageHeaderFooter
        pageNumber={side === "left" ? leftPg : rightPg}
        sectionLabel="OUR SERVICES"
        side={side}
        hideLeafShadow={hideLeafShadow}
      >
        <OurServicesSpread
          side={side}
          onJumpToStage={onJumpToStage}
          onNavigateBook={onNavigateBook}
        />
      </PageHeaderFooter>
    );
  }

  // SPREADS 3..7 — FIVE CORE SKILL CHAPTERS
  if (spreadIndex >= 3 && spreadIndex <= 7) {
    const chapter = chapters[spreadIndex - 3];
    if (side === "left") {
      return (
        <PageHeaderFooter
          pageNumber={leftPg}
          sectionLabel={`CHAPTER ${chapter.number}`}
          side="left"
          hideLeafShadow={hideLeafShadow}
        >
          <SkillChapterIntro
            chapter={chapter}
            onJumpToShowcase={() => onInspectChapter(chapter)}
          />
        </PageHeaderFooter>
      );
    }

    return (
      <PageHeaderFooter
        pageNumber={rightPg}
        sectionLabel={chapter.title.toUpperCase()}
        side="right"
        hideLeafShadow={hideLeafShadow}
        dimLeafShadow={isVideoExpanded}
      >
        <ProjectShowcase
          key={chapter.id}
          chapter={chapter}
          onOpenModal={onInspectChapter}
          isExpanded={isVideoExpanded}
          onExpandChange={(expanded) => {
            if (expanded && onOpenExpandedVideo) {
              onOpenExpandedVideo(chapter);
            } else {
              onVideoExpandChange?.(expanded);
            }
          }}
        />
      </PageHeaderFooter>
    );
  }

  // SPREAD 8 — CONTENT CREATION & SOCIAL MEDIA (3–5+ INSTAGRAM PAGES)
  if (spreadIndex === 8) {
    if (side === "left") {
      return (
        <PageHeaderFooter pageNumber={leftPg} sectionLabel="SOCIAL DIRECTION" side="left" hideLeafShadow={hideLeafShadow}>
          <div className="h-full flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#B96535]">
                <Instagram className="w-3 h-3" />
                <span>Multi-Page Management</span>
              </div>
              <h2
                className="text-2xl sm:text-[26px] font-bold leading-[1.05] text-[#171613]"
                style={{ fontFamily: "var(--font-serif-editorial)" }}
              >
                {socialMediaSection.heading}
              </h2>
              <p className="text-xs font-semibold text-[#171613]/85">
                {socialMediaSection.subheading}
              </p>
              <p className="text-[11px] sm:text-xs text-[#171613]/75 leading-relaxed">
                {socialMediaSection.description}
              </p>
            </div>

            <div className="rounded-lg bg-[#171613] text-[#FAF8F2] p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#D3834E]">
                  Active Capacity (Editable)
                </div>
                <div
                  className="text-2xl sm:text-3xl font-bold mt-0.5 tabular-nums"
                  style={{ fontFamily: "var(--font-serif-editorial)" }}
                >
                  {owner.instagramPagesManaged} Pages
                </div>
              </div>
              <div className="text-right text-[10px] text-[#FAF8F2]/70 max-w-[140px] leading-snug">
                Visual consistency, content systems &amp; reels
              </div>
            </div>

            <div className="space-y-1.5 border-t border-[#171613]/12 pt-2.5">
              {socialMediaSection.highlights.map((item, i) => (
                <div key={item} className="flex items-center gap-2 text-[11px] text-[#171613]/82">
                  <span className="font-mono text-[9px] text-[#B96535] tabular-nums">
                    0{i + 1}
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </PageHeaderFooter>
      );
    }

    // Spread 7 Right — 2x2 Visual Consistency Grid (zero invented stats/clients)
    return (
      <PageHeaderFooter pageNumber={rightPg} sectionLabel="FEED SYSTEMS" side="right" hideLeafShadow={hideLeafShadow}>
        <div className="h-full flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between border-b border-[#171613]/12 pb-2">
            <div>
              <h3 className="text-sm font-semibold text-[#171613]">
                Instagram Page Visual Slots
              </h3>
              <p className="text-[10px] text-[#171613]/60">
                Editable niche slots &amp; visual mood systems in portfolioData.ts
              </p>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#B96535]">
              3–5+ Grid
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 flex-1 min-h-0">
            {socialMediaSection.pages.map((page) => (
              <div
                key={page.id}
                className="rounded-lg border border-[#171613]/12 bg-[#FAF8F2] overflow-hidden flex flex-col"
              >
                <div className="relative flex-1 min-h-[70px] bg-[#171613] overflow-hidden">
                  <img
                    src={page.image}
                    alt={page.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute bottom-1.5 left-2 right-2 text-[9px] font-mono text-[#FAF8F2] truncate">
                    {page.format}
                  </div>
                </div>
                <div className="p-2 space-y-0.5">
                  <div className="text-[10.5px] font-semibold text-[#171613] truncate">
                    {page.label}
                  </div>
                  <div className="text-[9.5px] text-[#171613]/62 truncate">
                    {page.visualTone}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PageHeaderFooter>
    );
  }

  // SPREAD 9 — FINAL CONTACT SPREAD
  if (side === "left") {
    return (
      <PageHeaderFooter pageNumber={leftPg} sectionLabel="SUMMARY" side="left" hideLeafShadow={hideLeafShadow}>
        <ContactLeftPage onJumpToStage={onJumpToStage} />
      </PageHeaderFooter>
    );
  }

  return (
    <PageHeaderFooter pageNumber={rightPg} sectionLabel="CONTACT" side="right" hideLeafShadow={hideLeafShadow}>
      <ContactRightPage
        onCloseBook={() => onJumpToStage(10)}
        onNavigateBook={onNavigateBook}
      />
    </PageHeaderFooter>
  );
}
