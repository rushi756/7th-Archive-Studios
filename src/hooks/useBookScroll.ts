"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  BOOK_TIMING_MS,
  TOTAL_BOOK_SPREADS,
  buildBookProgressState,
  evaluateBookWheelGesture,
  type BookProgressState,
} from "@/src/lib/bookNavigation";
import type { PortfolioBookHandle } from "@/src/components/portfolio/PortfolioBook";

export function useBookScroll(
  sectionRef: RefObject<HTMLElement | null>,
  bookRef: RefObject<PortfolioBookHandle | null>
) {
  const [bookState, setBookState] = useState<BookProgressState>(() =>
    buildBookProgressState(-1, false, 0)
  );
  const [entryProgress, setEntryProgress] = useState(0);

  const stageRef = useRef(-1);
  stageRef.current = bookState.stageIndex;

  const wheelAccumRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const hasEnteredRef = useRef(false);

  // Smooth ~1400ms physical entrance once `#portfolio-book` scrolls into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setEntryProgress(1);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasEnteredRef.current) {
          hasEnteredRef.current = true;
          setEntryProgress(1);
        }
      },
      { threshold: 0.16 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [sectionRef]);

  // Deliberate 1-flip-per-scroll-gesture controller on desktop/wheel devices
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const el = sectionRef.current;
      const book = bookRef.current;
      if (!el || !book) return;

      const rect = el.getBoundingClientRect();
      const decision = evaluateBookWheelGesture({
        rectTop: rect.top,
        rectBottom: rect.bottom,
        viewportHeight: window.innerHeight,
        deltaY: e.deltaY,
        stageIndex: book.getStageIndex(),
        totalSpreads: TOTAL_BOOK_SPREADS,
        isBusy: book.isBusy(),
      });

      if (decision === "pass") {
        wheelAccumRef.current = 0;
        return;
      }

      // Consume scroll inside active book stage so page never jumps or skips multiple spreads
      e.preventDefault();

      // Park cutting mat squarely in viewport when entering from slightly above/below edge
      if (Math.abs(rect.top) > 3) {
        const targetY = Math.max(0, window.scrollY + rect.top);
        window.scrollTo({ top: targetY, behavior: "auto" });
      }

      if (decision === "consume-locked") {
        wheelAccumRef.current = 0;
        return;
      }

      // Accumulate small trackpad micro-deltas up to deliberate threshold
      wheelAccumRef.current += e.deltaY;
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 220);

      if (Math.abs(wheelAccumRef.current) < 32) {
        return;
      }

      wheelAccumRef.current = 0;
      if (decision === "flip-next") {
        book.flipNext();
      } else if (decision === "flip-prev") {
        book.flipPrev();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
    };
  }, [sectionRef, bookRef]);

  const scrollToStage = useCallback(
    (targetStage: number) => {
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const destY = Math.max(0, Math.round(window.scrollY + rect.top));
      const alreadyInView = Math.abs(rect.top) <= 80;

      const triggerFlip = () => {
        bookRef.current?.flipToStage(targetStage);
      };

      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced || alreadyInView) {
        if (!alreadyInView) {
          window.scrollTo(0, destY);
        }
        hasEnteredRef.current = true;
        setEntryProgress(1);
        triggerFlip();
        return;
      }

      // Calm cross-section transition (~920ms), then flip cleanly to requested stage
      const fromY = window.scrollY;
      const delta = destY - fromY;
      const duration = BOOK_TIMING_MS.sectionScrollDuration;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        window.scrollTo(0, Math.round(fromY + delta * eased));
        if (t < 1) {
          scrollRafRef.current = requestAnimationFrame(step);
        } else {
          scrollRafRef.current = null;
          hasEnteredRef.current = true;
          setEntryProgress(1);
          triggerFlip();
        }
      };

      scrollRafRef.current = requestAnimationFrame(step);
    },
    [sectionRef, bookRef]
  );

  const goNext = useCallback(() => {
    bookRef.current?.flipNext();
  }, [bookRef]);

  const goPrev = useCallback(() => {
    bookRef.current?.flipPrev();
  }, [bookRef]);

  return {
    bookState,
    setBookState,
    entryProgress,
    scrollToStage,
    goNext,
    goPrev,
  };
}
