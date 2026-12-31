"use client";

import { useEffect, useRef, useState } from "react";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";

export function OurProcess() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { process } = AGENCY_CONFIG;

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="heading-our-process"
      className="relative w-full bg-[#F0F1FA] text-[#0E0F14] py-20 sm:py-28 px-5 sm:px-10 border-t border-[#0E0F14]/10"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6 space-y-2.5">
            <div className="text-[10.5px] font-mono uppercase tracking-[0.24em] text-[#2A44F5]">
              {process.kicker}
            </div>
            <h2
              id="heading-our-process"
              className="text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.0] text-[#0E0F14]"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              {process.heading}
            </h2>
          </div>

          <p className="lg:col-span-6 text-sm sm:text-[15px] text-[#0E0F14]/68 leading-relaxed lg:text-right max-w-lg lg:ml-auto">
            {process.description}
          </p>
        </div>

        {/* 4-Stage Visual Timeline */}
        <div className="relative">
          {/* Horizontal connector line (desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-0 right-0 h-px bg-[#0E0F14]/14"
          >
            <div
              className="h-full bg-[#2A44F5] origin-left transition-transform duration-1000 ease-out"
              style={{ transform: revealed ? "scaleX(1)" : "scaleX(0)" }}
            />
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 relative">
            {process.stages.map((stage, idx) => (
              <li
                key={stage.id}
                className="space-y-4 transition-all duration-700 ease-out"
                style={{
                  opacity: revealed ? 1 : 0,
                  transform: revealed ? "translateY(0)" : "translateY(18px)",
                  transitionDelay: `${idx * 100}ms`,
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-white border border-[#0E0F14]/14 flex items-center justify-center font-mono text-xs font-semibold text-[#2A44F5] tabular-nums relative z-10 shadow-sm">
                    {stage.number}
                  </span>
                  <span
                    className="h-px flex-1 bg-[#0E0F14]/14 lg:hidden"
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-2 pr-2">
                  <h3
                    className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#0E0F14]"
                    style={{ fontFamily: "var(--font-display-agency)" }}
                  >
                    {stage.number} — {stage.title}
                  </h3>
                  <p className="text-sm font-medium text-[#0E0F14]/88 leading-snug">
                    {stage.summary}
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#0E0F14]/65 leading-relaxed">
                    {stage.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
