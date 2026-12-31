"use client";

import { ArrowDown, ArrowLeft } from "lucide-react";
import { BOOKING_PAGE_CONTENT } from "@/src/data/bookingPageContent";

interface BookingHeroProps {
  onBackToPortfolio: () => void;
  onBookCallClick?: () => void;
  showBookCallButton?: boolean;
}

export function BookingHero({
  onBackToPortfolio,
  onBookCallClick,
  showBookCallButton = true,
}: BookingHeroProps) {
  const { hero } = BOOKING_PAGE_CONTENT;

  return (
    <section className="relative pt-10 sm:pt-14 pb-8 sm:pb-10 px-5 sm:px-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-7">
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="inline-flex items-center gap-2 text-xs font-bold tracking-[-0.025em] text-[#0E0F14]/72 hover:text-[#2A44F5] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{hero.backButtonLabel}</span>
        </button>

        <span className="text-[9.5px] sm:text-[10.5px] font-mono uppercase tracking-[0.06em] sm:tracking-[0.22em] text-[#2A44F5] text-right whitespace-nowrap">
          {hero.kickerLabel}
        </span>
      </div>

      <div className="space-y-4 border-b border-[#0E0F14]/12 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.04] text-[#0E0F14]"
            style={{ fontFamily: "var(--font-display-agency)", textWrap: "balance" }}
          >
            {hero.heading}
          </h1>

          {showBookCallButton && onBookCallClick && (
            <button
              type="button"
              onClick={onBookCallClick}
              aria-label={hero.bookCallAriaLabel}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0E0F14] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#2A44F5] transition-colors shadow-sm cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-center"
            >
              <span>{hero.bookCallButtonLabel}</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <p className="text-sm sm:text-base text-[#0E0F14]/72 leading-relaxed max-w-2xl">
          {hero.description}
        </p>
      </div>
    </section>
  );
}
