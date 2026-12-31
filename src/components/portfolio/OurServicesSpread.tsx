"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_CONFIG, type BookServiceItem } from "@/src/data/portfolioData";

interface OurServicesSpreadProps {
  side: "left" | "right";
  onJumpToStage: (stageIndex: number) => void;
  onNavigateBook?: (type: "service" | "meeting", serviceId?: string) => void;
}

export function OurServicesSpread({
  side,
  onJumpToStage,
  onNavigateBook,
}: OurServicesSpreadProps) {
  const { ourServices } = PORTFOLIO_CONFIG;
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const items: BookServiceItem[] =
    side === "left" ? ourServices.items.slice(0, 4) : ourServices.items.slice(4, 8);

  if (side === "left") {
    return (
      <div className="h-full flex flex-col justify-between gap-2.5">
        {/* Refined Editorial Spread Title */}
        <div className="space-y-1 border-b border-[#171613]/12 pb-2">
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.22em] text-[#B96535]">
            <span>Studio Offering</span>
            <span className="tabular-nums text-[#171613]/45">01 — 04</span>
          </div>
          <h2
            className="text-2xl sm:text-[27px] font-bold tracking-tight leading-[1.0] text-[#171613]"
            style={{ fontFamily: "var(--font-serif-editorial)" }}
          >
            {ourServices.heading}
          </h2>
          <p className="text-[10.5px] sm:text-[11px] text-[#171613]/72 leading-snug">
            {ourServices.subtitle}
          </p>
        </div>

        {/* Services 01 – 04 */}
        <div className="flex-1 min-h-0 flex flex-col justify-center divide-y divide-[#171613]/10">
          {items.map((service) => {
            const isHovered = hoveredId === service.id;
            return (
              <button
                key={service.id}
                type="button"
                onMouseEnter={() => setHoveredId(service.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(service.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => {
                  if (typeof service.chapterStageIndex === "number") {
                    onJumpToStage(service.chapterStageIndex);
                  }
                }}
                className={`group w-full py-2 flex items-center gap-2.5 sm:gap-3 text-left transition-colors cursor-pointer rounded-sm px-1 -mx-1 ${
                  isHovered ? "bg-[#F2EDE4]/90" : "hover:bg-[#F2EDE4]/70"
                }`}
              >
                <span className="font-mono text-[9.5px] font-semibold text-[#B96535] tabular-nums shrink-0 w-5">
                  {service.number}
                </span>

                <div className="w-11 h-9 sm:w-12 sm:h-10 rounded-[4px] overflow-hidden border border-[#171613]/14 bg-[#171613] shrink-0">
                  <img
                    src={service.previewImage}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.08]"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div
                    className="text-[12px] sm:text-[13px] font-semibold text-[#171613] group-hover:text-[#B96535] transition-colors leading-tight truncate"
                    style={{ fontFamily: "var(--font-serif-editorial)" }}
                  >
                    {service.title}
                  </div>
                  <p className="text-[9.5px] sm:text-[10px] text-[#171613]/68 leading-snug line-clamp-2">
                    {service.description}
                  </p>
                </div>

                <span className="text-[9px] font-mono text-[#171613]/38 group-hover:text-[#B96535] shrink-0 transition-colors">
                  →
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[9.5px] text-[#171613]/52 font-mono uppercase tracking-[0.14em] border-t border-[#171613]/10 pt-1.5 flex items-center justify-between">
          <span>Select any craft to inspect work</span>
          <span className="text-[#B96535]">Pg 05</span>
        </div>
      </div>
    );
  }

  // Right Page — Services 05 – 08 + Compact Studio Note
  return (
    <div className="h-full flex flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between border-b border-[#171613]/12 pb-2 text-[9px] font-mono uppercase tracking-[0.22em] text-[#171613]/52">
        <span>Continued · Full Scope</span>
        <span className="tabular-nums text-[#B96535]">05 — 08</span>
      </div>

      {/* Services 05 – 08 */}
      <div className="flex-1 min-h-0 flex flex-col justify-center divide-y divide-[#171613]/10">
        {items.map((service) => {
          const isHovered = hoveredId === service.id;
          const isCustom = service.id === "custom-creative-projects";
          return (
            <button
              key={service.id}
              type="button"
              onMouseEnter={() => setHoveredId(service.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(service.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => {
                if (isCustom && onNavigateBook) {
                  onNavigateBook("service", "custom-on-demand");
                } else if (typeof service.chapterStageIndex === "number") {
                  onJumpToStage(service.chapterStageIndex);
                }
              }}
              className={`group w-full py-2 flex items-center gap-2.5 sm:gap-3 text-left transition-colors cursor-pointer rounded-sm px-1 -mx-1 ${
                isHovered ? "bg-[#F2EDE4]/90" : "hover:bg-[#F2EDE4]/70"
              }`}
            >
              <span className="font-mono text-[9.5px] font-semibold text-[#B96535] tabular-nums shrink-0 w-5">
                {service.number}
              </span>

              <div className="w-11 h-9 sm:w-12 sm:h-10 rounded-[4px] overflow-hidden border border-[#171613]/14 bg-[#171613] shrink-0">
                <img
                  src={service.previewImage}
                  alt={service.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.08]"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div
                  className="text-[12px] sm:text-[13px] font-semibold text-[#171613] group-hover:text-[#B96535] transition-colors leading-tight truncate"
                  style={{ fontFamily: "var(--font-serif-editorial)" }}
                >
                  {service.title}
                </div>
                <p className="text-[9.5px] sm:text-[10px] text-[#171613]/68 leading-snug line-clamp-2">
                  {service.description}
                </p>
              </div>

              <span className="text-[9px] font-mono text-[#171613]/38 group-hover:text-[#B96535] shrink-0 transition-colors">
                {isCustom ? "↗" : "→"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Editorial Closing Note & Subtle Action */}
      <div className="rounded-lg border border-[#171613]/12 bg-[#171613] text-[#FAF8F2] p-3 flex items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <div className="text-[8.5px] font-mono uppercase tracking-[0.2em] text-[#D3834E]">
            08 Disciplines · One Studio
          </div>
          <p className="text-[10px] text-[#FAF8F2]/80 leading-snug">
            Flip ahead to explore each showcase, or start a tailored enquiry.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onNavigateBook ? onNavigateBook("service") : onJumpToStage(3)
          }
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#B96535] text-[#FAF8F2] text-[10px] font-semibold hover:bg-[#D3834E] hover:text-[#171613] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{onNavigateBook ? "Book a Service" : "View Work"}</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
