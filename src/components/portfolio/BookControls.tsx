"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/src/data/portfolioData";
import { TOTAL_BOOK_SPREADS } from "@/src/lib/bookNavigation";

interface BookControlsProps {
  stageIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectStage: (stageIndex: number) => void;
}

const STAGE_NAV_ITEMS: Array<{ stage: number; label: string; shortLabel: string }> = [
  { stage: -1, label: "Cover", shortLabel: "Cover" },
  { stage: 0, label: "About", shortLabel: "About" },
  { stage: 1, label: "Skills", shortLabel: "Skills" },
  { stage: 2, label: "Services", shortLabel: "Services" },
  ...PORTFOLIO_CONFIG.chapters.map((ch) => ({
    stage: ch.stageIndex,
    label: `${ch.number} ${ch.title}`,
    shortLabel: ch.number,
  })),
  { stage: 8, label: "Social", shortLabel: "Social" },
  { stage: 9, label: "Contact", shortLabel: "Contact" },
  { stage: 10, label: "Close", shortLabel: "End" },
];

export function BookControls({
  stageIndex,
  onPrev,
  onNext,
  onSelectStage,
}: BookControlsProps) {
  const activeItem =
    STAGE_NAV_ITEMS.find((item) => item.stage === stageIndex) ?? STAGE_NAV_ITEMS[0];
  const isAtStart = stageIndex <= -1;
  const isAtEnd = stageIndex >= TOTAL_BOOK_SPREADS;

  return (
    <>
      {/* Left / Right Side Floating Directional Buttons on Cutting Mat */}
      <button
        type="button"
        onClick={onPrev}
        disabled={isAtStart}
        aria-label="Previous spread"
        className={`hidden md:flex absolute left-4 lg:left-7 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full items-center justify-center border border-[#FAF8F2]/30 bg-[#FAF8F2]/92 text-[#171613] shadow-md transition-all ${
          isAtStart
            ? "opacity-30 cursor-not-allowed"
            : "hover:bg-[#171613] hover:text-[#FAF8F2] hover:scale-105 cursor-pointer"
        }`}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={isAtEnd}
        aria-label="Next spread"
        className={`hidden md:flex absolute right-4 lg:right-7 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full items-center justify-center border border-[#FAF8F2]/30 bg-[#FAF8F2]/92 text-[#171613] shadow-md transition-all ${
          isAtEnd
            ? "opacity-30 cursor-not-allowed"
            : "hover:bg-[#171613] hover:text-[#FAF8F2] hover:scale-105 cursor-pointer"
        }`}
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Bottom Compact Tactile Navigator */}
      <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[94vw]">
        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#FAF8F2]/96 border border-[#171613]/14 shadow-md">
          <button
            type="button"
            onClick={onPrev}
            disabled={isAtStart}
            aria-label="Previous book page"
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              isAtStart
                ? "opacity-30 cursor-not-allowed text-[#171613]"
                : "text-[#171613] hover:bg-[#171613] hover:text-[#FAF8F2] cursor-pointer"
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {/* Desktop Index Strip */}
          <nav
            aria-label="Portfolio book chapters"
            className="hidden md:flex items-center gap-1"
          >
            {STAGE_NAV_ITEMS.map((item) => {
              const isActive = item.stage === stageIndex;
              return (
                <button
                  key={item.stage}
                  type="button"
                  onClick={() => onSelectStage(item.stage)}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-2 py-1 rounded-full text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#B96535] text-[#FAF8F2]"
                      : "text-[#171613]/68 hover:text-[#171613] hover:bg-[#171613]/6"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Mobile Compact Progress Label & Quick Dots */}
          <div className="flex md:hidden items-center gap-2 px-1">
            <span className="text-[11px] font-semibold text-[#171613] whitespace-nowrap">
              {activeItem.label}
            </span>
            <span className="text-[10px] font-mono text-[#171613]/45 tabular-nums">
              {stageIndex + 2}/{STAGE_NAV_ITEMS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onNext}
            disabled={isAtEnd}
            aria-label="Next book page"
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              isAtEnd
                ? "opacity-30 cursor-not-allowed text-[#171613]"
                : "text-[#171613] hover:bg-[#171613] hover:text-[#FAF8F2] cursor-pointer"
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
