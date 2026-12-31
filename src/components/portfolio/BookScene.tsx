"use client";

import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import type { SkillChapterData } from "@/src/data/portfolioData";
import { useBookScroll } from "@/src/hooks/useBookScroll";
import { PortfolioBook, type PortfolioBookHandle } from "@/src/components/portfolio/PortfolioBook";
import { BookControls } from "@/src/components/portfolio/BookControls";
import { ShowcaseLightboxModal } from "@/src/components/portfolio/ProjectShowcase";
import { LeafShadowLayer } from "@/src/components/portfolio/LeafShadowLayer";

export interface BookSceneHandle {
  scrollToStage: (stageIndex: number) => void;
}

interface BookSceneProps {
  onNavigateBook?: (type?: "service" | "meeting", serviceId?: string) => void;
}

const RULER_TICKS = Array.from({ length: 19 }, (_, idx) => idx + 1);

export const BookScene = forwardRef<BookSceneHandle, BookSceneProps>(function BookScene(
  { onNavigateBook },
  ref
) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bookRef = useRef<PortfolioBookHandle | null>(null);

  const { bookState, setBookState, entryProgress, scrollToStage, goNext, goPrev } = useBookScroll(
    sectionRef,
    bookRef
  );
  const [modalChapter, setModalChapter] = useState<SkillChapterData | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      scrollToStage,
    }),
    [scrollToStage]
  );

  // Keyboard navigation when book section is in viewport & lightbox closed
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalChapter) {
        setModalChapter(null);
        return;
      }
      if (modalChapter) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.55 || rect.bottom < window.innerHeight * 0.45) {
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, modalChapter]);

  return (
    <section
      id="portfolio-book"
      aria-label="Interactive 3D Portfolio Book"
      ref={sectionRef}
      className="relative w-full h-[100dvh] min-h-[660px] bg-[#1F5B3B] overflow-hidden cutting-mat-surface flex flex-col justify-between"
    >
      {/* Subtle 45° / 60° Cutting Mat Drafting Guide Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.13] z-0"
      >
        <line x1="0" y1="900" x2="900" y2="0" stroke="#E6F7EC" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="540" y1="900" x2="1440" y2="0" stroke="#E6F7EC" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="0" y1="0" x2="900" y2="900" stroke="#E6F7EC" strokeWidth="0.8" strokeDasharray="4 8" />
      </svg>

      {/* Cutting Mat Perimeter Ruler Frame, Ticks & Crosshairs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-5 border border-[#E6F7EC]/30 rounded-sm z-5"
      >
        {/* Top Ruler Numbers */}
        <div className="hidden sm:flex justify-between px-8 -mt-2.5 text-[9px] font-mono text-[#E6F7EC]/70 tabular-nums">
          {RULER_TICKS.map((n) => (
            <span key={`top-${n}`} className="bg-[#1B5134] px-1.5 rounded-[2px]">
              {n}
            </span>
          ))}
        </div>

        {/* Left Ruler Numbers */}
        <div className="hidden sm:flex flex-col justify-between py-6 -ml-2.5 h-full text-[9px] font-mono text-[#E6F7EC]/70 tabular-nums w-4 items-center">
          {RULER_TICKS.slice(0, 12).map((n) => (
            <span key={`left-${n}`} className="bg-[#1B5134] leading-none px-0.5 rounded-[2px]">
              {n}
            </span>
          ))}
        </div>

        {/* Right Ruler Tick Marks */}
        <div className="hidden sm:flex flex-col justify-between py-6 -mr-1.5 h-full w-2 items-end absolute right-0 top-0">
          {RULER_TICKS.slice(0, 12).map((n) => (
            <span key={`rtick-${n}`} className="w-1.5 h-px bg-[#E6F7EC]/40" />
          ))}
        </div>

        {/* Corner Crop Crosshairs */}
        <span className="absolute -top-1.5 -left-1.5 text-[10px] font-mono text-[#E6F7EC]/65">+</span>
        <span className="absolute -top-1.5 -right-1.5 text-[10px] font-mono text-[#E6F7EC]/65">+</span>
        <span className="absolute -bottom-1.5 -left-1.5 text-[10px] font-mono text-[#E6F7EC]/65">+</span>
        <span className="absolute -bottom-1.5 -right-1.5 text-[10px] font-mono text-[#E6F7EC]/65">+</span>

        <div className="hidden sm:block absolute top-2.5 left-4 text-[8.5px] font-mono tracking-[0.2em] uppercase text-[#E6F7EC]/55">
          OUR PORTFOLIO · 7TH ARCHIVE STUDIOS · CUTTING MAT 60×45
        </div>
        <div className="hidden sm:block absolute top-2.5 right-4 text-[8.5px] font-mono tracking-[0.16em] uppercase text-[#E6F7EC]/55">
          DRAG CORNER, SCROLL OR USE ARROWS
        </div>
      </div>

      {/* Cohesive Sunlight, Multi-Depth Canopy Shadows & Overhanging Upper-Right Tree Boughs */}
      <LeafShadowLayer surface="mat" />

      {/* StPageFlip Interactive Leather Portfolio Book */}
      <div className="relative z-20 flex-1 min-h-0 w-full flex items-center justify-center">
        <PortfolioBook
          ref={bookRef}
          entryProgress={entryProgress}
          onStateChange={setBookState}
          onInspectChapter={setModalChapter}
          onNavigateBook={onNavigateBook}
        />
      </div>

      {/* Floating Tactile Controls */}
      <BookControls
        stageIndex={bookState.stageIndex}
        onPrev={goPrev}
        onNext={goNext}
        onSelectStage={scrollToStage}
      />

      {/* Expanded Interactive Showcase Lightbox Modal */}
      <ShowcaseLightboxModal
        chapter={modalChapter}
        onClose={() => setModalChapter(null)}
      />
    </section>
  );
});
