"use client";

import { ArrowUpRight, BookOpen } from "lucide-react";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";
import { AGENCY_CAPABILITIES, CAPABILITY_GROUPS } from "@/src/data/serviceData";

interface AgencyCapabilitiesProps {
  onSelectChapter: (stageIndex: number) => void;
  onBookService: (serviceId?: string) => void;
}

export function AgencyCapabilities({
  onSelectChapter,
  onBookService,
}: AgencyCapabilitiesProps) {
  return (
    <section
      id="capabilities"
      aria-labelledby="heading-agency-capabilities"
      className="relative w-full bg-[#F2EDE4] text-[#171613] py-20 sm:py-28 px-5 sm:px-10 border-t border-[#171613]/12"
    >
      <div className="max-w-7xl mx-auto space-y-16 sm:space-y-20">
        {/* Editorial Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end border-b border-[#171613]/14 pb-10">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-[10.5px] font-mono uppercase tracking-[0.24em] text-[#B96535]">
              {AGENCY_CONFIG.name} · Capabilities
            </div>
            <h2
              id="heading-agency-capabilities"
              className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.02] text-[#171613]"
              style={{ fontFamily: "var(--font-serif-editorial)", textWrap: "balance" }}
            >
              Crafted across video, design &amp; digital storytelling.
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4">
            <p className="text-sm sm:text-[15px] text-[#171613]/72 leading-relaxed lg:text-right max-w-md">
              Three connected disciplines designed to take an idea from rough concept to finished visual execution.
            </p>
            <button
              type="button"
              onClick={() => onBookService()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171613] text-[#FAF8F2] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#B96535] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Book a Service</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Three Editorial Capability Groups */}
        <div className="space-y-16 sm:space-y-20">
          {CAPABILITY_GROUPS.map((group) => {
            const items = AGENCY_CAPABILITIES.filter((cap) => cap.groupId === group.id);
            return (
              <div
                key={group.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
              >
                {/* Sticky-like Left Editorial Group Anchor */}
                <div className="lg:col-span-4 space-y-3 lg:sticky lg:top-10">
                  <div className="flex items-center gap-3">
                    <span
                      className="font-mono text-xs font-semibold tracking-[0.18em] tabular-nums"
                      style={{ color: group.accentColor }}
                    >
                      {group.number}
                    </span>
                    <span className="h-px w-8 bg-[#171613]/20" aria-hidden="true" />
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#171613]/55">
                      {items.length} Services
                    </span>
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171613]"
                    style={{ fontFamily: "var(--font-serif-editorial)" }}
                  >
                    {group.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#171613]/68 leading-relaxed max-w-xs">
                    {group.subtitle}
                  </p>
                </div>

                {/* Right Capability List with Visual Previews & Dual Links */}
                <div className="lg:col-span-8 border-t border-[#171613]/14 divide-y divide-[#171613]/12">
                  {items.map((cap) => (
                    <article
                      key={cap.id}
                      className="group py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 transition-colors"
                    >
                      <div className="w-full sm:w-28 h-24 sm:h-20 rounded-lg overflow-hidden border border-[#171613]/14 bg-[#171613] shrink-0">
                        <img
                          src={cap.previewImage}
                          alt={cap.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <h4
                          className="text-lg sm:text-xl font-medium text-[#171613] group-hover:text-[#B96535] transition-colors"
                          style={{ fontFamily: "var(--font-serif-editorial)" }}
                        >
                          {cap.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#171613]/72 leading-relaxed">
                          {cap.shortExplanation}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 shrink-0 text-[11px] font-medium">
                        <button
                          type="button"
                          onClick={() => onSelectChapter(cap.chapterStageIndex)}
                          className="inline-flex items-center gap-1.5 text-[#171613]/72 hover:text-[#171613] underline underline-offset-4 decoration-[#171613]/25 hover:decoration-[#171613] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>View Work</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onBookService(cap.bookingServiceId)}
                          className="inline-flex items-center gap-1 text-[#B96535] hover:text-[#8C431C] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Book Service</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
