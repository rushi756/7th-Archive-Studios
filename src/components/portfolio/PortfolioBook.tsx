"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { PageFlip } from "page-flip";
import { ArrowRight, RotateCcw, X } from "lucide-react";
import { PORTFOLIO_CONFIG, type SkillChapterData } from "@/src/data/portfolioData";
import {
  BOOK_TIMING_MS,
  TOTAL_BOOK_SPREADS,
  TOTAL_ST_PAGES,
  buildBookProgressState,
  getBookThicknessRatios,
  getStFlipTimeSetting,
  stPageIndexToStage,
  stageToStPageIndex,
  stepStage,
  type BookProgressState,
} from "@/src/lib/bookNavigation";
import { BookCover } from "@/src/components/portfolio/BookCover";
import { BookPage } from "@/src/components/portfolio/BookPage";
import { LeafShadowLayer } from "@/src/components/portfolio/LeafShadowLayer";
import { ProjectShowcase } from "@/src/components/portfolio/ProjectShowcase";

export interface PortfolioBookHandle {
  flipNext: () => void;
  flipPrev: () => void;
  flipToStage: (stageIndex: number) => void;
  getStageIndex: () => number;
  isBusy: () => boolean;
}

interface PortfolioBookProps {
  entryProgress: number;
  onStateChange: (state: BookProgressState) => void;
  onInspectChapter: (chapter: SkillChapterData) => void;
  onNavigateBook?: (type?: "service" | "meeting", serviceId?: string) => void;
}

const RIGHT_EDGE_TABS: Array<{ stage: number; label: string; shortTag: string }> = [
  { stage: 0, label: "About Us", shortTag: "ABOUT" },
  { stage: 1, label: "Our Skills", shortTag: "INDEX" },
  { stage: 2, label: "Our Services", shortTag: "SVCS" },
  { stage: 3, label: "01 Video", shortTag: "01" },
  { stage: 4, label: "02 Reels", shortTag: "02" },
  { stage: 5, label: "03 Motion", shortTag: "03" },
  { stage: 6, label: "04 Type", shortTag: "04" },
  { stage: 7, label: "05 Web", shortTag: "05" },
  { stage: 8, label: "Social", shortTag: "IG" },
  { stage: 9, label: "Contact", shortTag: "INFO" },
];

const FINALE_MATRIX = [
  "0000110000110000",
  "0001001001001000",
  "0001000110001000",
  "0000111111110000",
  "0111111111111110",
  "0111111001111110",
  "0111111001111110",
  "0011111001111100",
  "0011111001111100",
  "0011111001111100",
  "0011111001111100",
  "0011111111111100",
];

function computeResponsivePageDims(viewportW: number, viewportH: number) {
  const isMobile = viewportW < 768;
  if (isMobile) {
    const pageW = Math.max(268, Math.min(362, viewportW - 24));
    const pageH = Math.max(370, Math.min(520, Math.round(viewportH * 0.68)));
    return { isMobile: true, pageW, pageH };
  }
  const availW = Math.max(600, Math.min(920, viewportW - 140));
  const availH = Math.max(420, Math.min(580, Math.round(viewportH * 0.72)));
  let pageW = Math.floor(availW / 2);
  let pageH = Math.round(pageW * 1.26);
  if (pageH > availH) {
    pageH = availH;
    pageW = Math.floor(pageH / 1.26);
  }
  return { isMobile: false, pageW, pageH };
}

export const PortfolioBook = forwardRef<PortfolioBookHandle, PortfolioBookProps>(
  function PortfolioBook(
    { entryProgress, onStateChange, onInspectChapter, onNavigateBook },
    ref
  ) {
    const stageHostRef = useRef<HTMLDivElement | null>(null);
    const pagesPoolRef = useRef<HTMLDivElement | null>(null);
    const pageFlipRef = useRef<PageFlip | null>(null);

    const [bookState, setBookState] = useState<BookProgressState>(() =>
      buildBookProgressState(-1, false, 0)
    );
    const [orientation, setOrientation] = useState<"portrait" | "landscape">("landscape");
    const [dims, setDims] = useState(() =>
      typeof window !== "undefined"
        ? computeResponsivePageDims(window.innerWidth, window.innerHeight)
        : { isMobile: false, pageW: 430, pageH: 550 }
    );
    const [expandedChapter, setExpandedChapter] = useState<SkillChapterData | null>(null);

    const stateRef = useRef(bookState);
    stateRef.current = bookState;

    const orientationRef = useRef(orientation);
    orientationRef.current = orientation;

    const cooldownUntilRef = useRef(0);
    const flippingLockRef = useRef(false);
    const lockTimerRef = useRef<number | null>(null);
    const expectedPageRef = useRef<number | null>(null);
    const renderObjRef = useRef<{
      drawFrame?: () => void;
      update?: () => void;
      finishAnimation?: () => void;
      animation?: unknown;
    } | null>(null);
    const onStateChangeRef = useRef(onStateChange);
    onStateChangeRef.current = onStateChange;

    const clearFlipLock = useCallback(() => {
      flippingLockRef.current = false;
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
    }, []);

    const syncPublishedState = useCallback((next: BookProgressState) => {
      stateRef.current = next;
      setBookState(next);
      onStateChangeRef.current(next);
    }, []);

    const armFlipLock = useCallback(
      (durationMs: number) => {
        flippingLockRef.current = true;
        if (lockTimerRef.current !== null) {
          window.clearTimeout(lockTimerRef.current);
        }
        lockTimerRef.current = window.setTimeout(() => {
          lockTimerRef.current = null;
          flippingLockRef.current = false;
          expectedPageRef.current = null;
          const inst = pageFlipRef.current;
          if (!inst) return;
          try {
            const liveIdx = inst.getCurrentPageIndex();
            syncPublishedState(buildBookProgressState(stPageIndexToStage(liveIdx), false, liveIdx));
          } catch {
            // Safe ignore if instance was torn down
          }
        }, durationMs + 450);
      },
      [syncPublishedState]
    );

    // Track viewport size for responsive single-page portrait vs double-page landscape StPageFlip
    useEffect(() => {
      const updateDims = () => {
        const next = computeResponsivePageDims(window.innerWidth, window.innerHeight);
        setDims((prev) =>
          prev.isMobile === next.isMobile &&
          Math.abs(prev.pageW - next.pageW) < 4 &&
          Math.abs(prev.pageH - next.pageH) < 4
            ? prev
            : next
        );
      };
      window.addEventListener("resize", updateDims, { passive: true });
      return () => window.removeEventListener("resize", updateDims);
    }, []);

    // Initialize the single authoritative StPageFlip instance via React ref
    useEffect(() => {
      const host = stageHostRef.current;
      const pool = pagesPoolRef.current;
      if (!host || !pool) return;

      const pageElements = Array.from(pool.children) as HTMLElement[];
      if (pageElements.length === 0) return;

      // Dedicated wrapper element because pageFlip.destroy() removes its root element from DOM
      const rootBlock = document.createElement("div");
      rootBlock.className = "stpageflip-root";
      host.innerHTML = "";
      host.appendChild(rootBlock);

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const startPageIndex = stateRef.current.stPageIndex;

      const instance = new PageFlip(rootBlock, {
        width: dims.pageW,
        height: dims.pageH,
        size: "stretch" as never,
        minWidth: 268,
        maxWidth: 460,
        minHeight: 370,
        maxHeight: 580,
        drawShadow: true,
        maxShadowOpacity: 0.45,
        flippingTime: prefersReduced ? 50 : BOOK_TIMING_MS.softFlipSetting,
        showCover: true,
        usePortrait: true,
        startPage: startPageIndex,
        autoSize: true,
        mobileScrollSupport: true,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance: 30,
        showPageCorners: true,
        disableFlipByClick: false,
      });

      instance.on("init", (e) => {
        const initObj = e.data as unknown as { page?: number; mode?: "portrait" | "landscape" };
        if (initObj?.mode) {
          setOrientation(initObj.mode);
        }
        const pg = typeof initObj?.page === "number" ? initObj.page : startPageIndex;
        syncPublishedState(buildBookProgressState(stPageIndexToStage(pg), false, pg));
      });

      instance.on("changeOrientation", (e) => {
        const mode = e.data as "portrait" | "landscape";
        setOrientation(mode);
      });

      instance.on("changeState", (e) => {
        const stateStr = String(e.data);
        if (stateStr === "flipping") {
          flippingLockRef.current = true;
          setExpandedChapter(null);
          syncPublishedState(
            buildBookProgressState(stateRef.current.stageIndex, true, stateRef.current.stPageIndex)
          );
        } else if (stateStr === "read") {
          clearFlipLock();
          cooldownUntilRef.current = performance.now() + BOOK_TIMING_MS.paperSettleCooldown;
          let liveIdx = instance.getCurrentPageIndex();
          const expected = expectedPageRef.current;
          expectedPageRef.current = null;
          if (typeof expected === "number" && expected !== liveIdx) {
            const liveStage = stPageIndexToStage(liveIdx);
            const expectedStage = stPageIndexToStage(expected);
            if (liveStage !== expectedStage) {
              try {
                instance.turnToPage(expected);
                liveIdx = instance.getCurrentPageIndex();
              } catch {
                // Fall back to live index
              }
            }
          }
          syncPublishedState(buildBookProgressState(stPageIndexToStage(liveIdx), false, liveIdx));
        }
      });

      instance.on("flip", (e) => {
        const pageIdx = Number(e.data);
        const nextStage = stPageIndexToStage(pageIdx);
        setExpandedChapter(null);
        syncPublishedState(buildBookProgressState(nextStage, flippingLockRef.current, pageIdx));
      });

      instance.loadFromHTML(pageElements);
      pageFlipRef.current = instance;

      // StPageFlip's internal Render.start() runs an infinite 60Hz rAF calling HTMLRender.drawFrame()
      // even while idle, overwriting `style.cssText` on all 20 pages every frame.
      // Gate drawFrame() to run only during flips, corner folds, drags, resizes, or settle frames.
      let disposed = false;
      let dirtyFrames = 8;
      const markDirty = (frames = 4) => {
        dirtyFrames = Math.max(dirtyFrames, frames);
      };

      const renderObj = (
        instance as unknown as {
          getRender?: () => {
            drawFrame?: () => void;
            update?: () => void;
            finishAnimation?: () => void;
            animation?: unknown;
          };
        }
      ).getRender?.();
      renderObjRef.current = renderObj ?? null;

      if (renderObj?.drawFrame) {
        const origDrawFrame = renderObj.drawFrame.bind(renderObj);
        renderObj.drawFrame = () => {
          if (disposed) return;
          let st = "read";
          try {
            st = String(instance.getState());
          } catch {
            st = "read";
          }
          if (st !== "read" || renderObj.animation !== null || dirtyFrames > 0) {
            if (dirtyFrames > 0) dirtyFrames -= 1;
            origDrawFrame();
          }
        };
      }

      if (renderObj?.update) {
        const origUpdate = renderObj.update.bind(renderObj);
        renderObj.update = () => {
          markDirty(6);
          origUpdate();
        };
      }

      instance.on("init", () => markDirty(6));
      instance.on("flip", () => markDirty(6));
      instance.on("changeOrientation", () => markDirty(6));
      instance.on("changeState", () => markDirty(4));
      instance.on("update", () => markDirty(6));

      return () => {
        disposed = true;
        clearFlipLock();
        expectedPageRef.current = null;
        renderObjRef.current = null;
        pageFlipRef.current = null;
        try {
          // Restore React-owned page DOM elements back to `pool` before StPageFlip destroys its block
          for (const el of pageElements) {
            el.style.cssText = "";
            el.classList.remove("stf__item", "--hard", "--soft", "--left", "--right", "--simple");
            pool.appendChild(el);
          }
          instance.destroy();
        } catch {
          // Safe teardown fallback
        }
        if (rootBlock.parentElement === host) {
          host.removeChild(rootBlock);
        }
      };
    }, [dims.isMobile, dims.pageW, dims.pageH, syncPublishedState, clearFlipLock]);

    const isBusy = useCallback(() => {
      if (flippingLockRef.current) return true;
      if (performance.now() < cooldownUntilRef.current) return true;
      const inst = pageFlipRef.current;
      if (!inst) return false;
      try {
        return inst.getState() === "flipping";
      } catch {
        return false;
      }
    }, []);

    const flipNext = useCallback(() => {
      const inst = pageFlipRef.current;
      if (!inst || isBusy()) return;

      const curPage = inst.getCurrentPageIndex();
      if (curPage >= TOTAL_ST_PAGES - 1) return;

      const curStage = stPageIndexToStage(curPage);
      const nextStage =
        orientationRef.current === "portrait"
          ? stPageIndexToStage(curPage + 1)
          : stepStage(curStage, 1, TOTAL_BOOK_SPREADS);

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const flipDuration = prefersReduced ? 50 : getStFlipTimeSetting(curStage, nextStage);
      inst.getSettings().flippingTime = flipDuration;

      expectedPageRef.current =
        orientationRef.current === "portrait"
          ? curPage + 1
          : stageToStPageIndex(nextStage, TOTAL_BOOK_SPREADS);
      armFlipLock(flipDuration);
      setExpandedChapter(null);
      inst.flipNext("top");
    }, [isBusy, armFlipLock]);

    const flipPrev = useCallback(() => {
      const inst = pageFlipRef.current;
      if (!inst || isBusy()) return;

      const curPage = inst.getCurrentPageIndex();
      if (curPage <= 0) return;

      const curStage = stPageIndexToStage(curPage);
      const prevStage =
        orientationRef.current === "portrait"
          ? stPageIndexToStage(curPage - 1)
          : stepStage(curStage, -1, TOTAL_BOOK_SPREADS);

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const flipDuration = prefersReduced ? 50 : getStFlipTimeSetting(curStage, prevStage);
      inst.getSettings().flippingTime = flipDuration;

      expectedPageRef.current =
        orientationRef.current === "portrait"
          ? curPage - 1
          : stageToStPageIndex(prevStage, TOTAL_BOOK_SPREADS);
      armFlipLock(flipDuration);
      setExpandedChapter(null);
      inst.flipPrev("top");
    }, [isBusy, armFlipLock]);

    const flipToStage = useCallback(
      (targetStage: number) => {
        const inst = pageFlipRef.current;
        if (!inst) return;

        // Finish any in-flight StPageFlip animation synchronously first.
        // Without this, StPageFlip's flipToPage() mutates currentSpreadIndex BEFORE
        // finishAnimation() increments it, causing rapid clicks to overshoot by +1 spread.
        const renderObj = renderObjRef.current;
        let isAnimating = false;
        try {
          isAnimating = inst.getState() === "flipping" || Boolean(renderObj?.animation);
        } catch {
          isAnimating = flippingLockRef.current;
        }
        if (isAnimating) {
          expectedPageRef.current = null;
          clearFlipLock();
          try {
            renderObj?.finishAnimation?.();
          } catch {
            // Safe fallback below
          }
        }

        const targetPage = stageToStPageIndex(targetStage, TOTAL_BOOK_SPREADS);
        const curPage = inst.getCurrentPageIndex();
        const curStage = stPageIndexToStage(curPage);
        if (curPage === targetPage || curStage === targetStage) {
          expectedPageRef.current = null;
          clearFlipLock();
          syncPublishedState(buildBookProgressState(targetStage, false, curPage));
          return;
        }

        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced) {
          expectedPageRef.current = null;
          clearFlipLock();
          inst.turnToPage(targetPage);
          syncPublishedState(buildBookProgressState(targetStage, false, targetPage));
          return;
        }

        const flipDuration = getStFlipTimeSetting(curStage, targetStage);
        inst.getSettings().flippingTime = flipDuration;
        setExpandedChapter(null);
        expectedPageRef.current = targetPage;
        armFlipLock(flipDuration);

        try {
          inst.flip(targetPage, "top");
        } catch {
          expectedPageRef.current = null;
          clearFlipLock();
          inst.turnToPage(targetPage);
          syncPublishedState(buildBookProgressState(targetStage, false, targetPage));
        }
      },
      [syncPublishedState, armFlipLock, clearFlipLock]
    );

    useImperativeHandle(
      ref,
      () => ({
        flipNext,
        flipPrev,
        flipToStage,
        getStageIndex: () => stateRef.current.stageIndex,
        isBusy,
      }),
      [flipNext, flipPrev, flipToStage, isBusy]
    );

    const { stageIndex, isFlipping } = bookState;
    const isPortrait = orientation === "portrait" || dims.isMobile;
    const isClosedFront = stageIndex <= -1;
    const isClosedBack = stageIndex >= TOTAL_BOOK_SPREADS;
    const isOpenSpread = !isClosedFront && !isClosedBack;

    const { leftStackRatio, rightStackRatio } = useMemo(
      () => getBookThicknessRatios(bookState.timeline, TOTAL_BOOK_SPREADS),
      [bookState.timeline]
    );

    // Subtle physical entrance onto cutting mat (~1400ms smooth curve)
    const entranceScale = 0.95 + 0.05 * entryProgress;
    const entranceY = 22 * (1 - entryProgress);

    // Smoothly center closed front cover (-25%), center open two-page spread (0%),
    // and shift slightly left (-3%) when Back Cover closes beside the Finale card.
    const desktopTranslateX = isPortrait
      ? "0%"
      : isClosedFront
      ? "-25%"
      : isClosedBack
      ? "-3%"
      : "0%";

    const containerWidth = isPortrait ? dims.pageW : dims.pageW * 2;
    const containerHeight = dims.pageH;

    // 20 HTML pages in exact StPageFlip `showCover: true` sequence
    const spreadIndices = useMemo(
      () => Array.from({ length: TOTAL_BOOK_SPREADS }, (_, idx) => idx),
      []
    );

    return (
      <div
        className="relative w-full h-full flex flex-col items-center justify-center select-none px-2 sm:px-4"
        data-book-stage={stageIndex}
        data-book-page={bookState.stPageIndex}
        data-book-flipping={isFlipping ? "true" : "false"}
        data-book-orientation={orientation}
      >
        {/* Physical Entrance Motion Container */}
        <div
          className="relative flex items-center justify-center"
          style={{
            width: `${containerWidth}px`,
            height: `${containerHeight}px`,
            transform: `translate3d(0, ${entranceY.toFixed(1)}px, 0) scale(${entranceScale.toFixed(4)})`,
            transition: `transform ${BOOK_TIMING_MS.entranceDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        >
          {/* Horizontal Cover-to-Spread Centering Wrapper */}
          <div
            className="relative w-full h-full"
            style={{
              transform: `translate3d(${desktopTranslateX}, 0, 0)`,
              transition: `transform ${BOOK_TIMING_MS.coverFlipSetting * 0.72}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            {/* Coherent Single-Sun Contact Shadow Cast Down-Left onto the Cutting Mat */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 h-12 rounded-full transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(4, 18, 9, 0.56) 0%, rgba(4, 18, 9, 0.24) 48%, rgba(4, 18, 9, 0) 76%)",
                left: isPortrait ? "2%" : isClosedFront ? "45%" : "-1%",
                right: isPortrait ? "2%" : isClosedBack ? "47%" : "0%",
                opacity: 0.88,
              }}
            />

            {/* Hardcover Backing Rim & Stacked Paper Slab Thickness (Desktop Landscape) */}
            {!isPortrait && (
              <>
                {/* Left Paper Stack Slab */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 bottom-3 left-0 rounded-l-[6px] transition-opacity duration-500"
                  style={{
                    width: `${Math.max(4, Math.round(11 * leftStackRatio))}px`,
                    transform: "translateX(-4px)",
                    opacity: isOpenSpread ? 0.94 : 0,
                    background:
                      "repeating-linear-gradient(90deg, #EDE7DA 0px, #EDE7DA 1.5px, #C7BFAE 2px, #FAF8F2 3px)",
                    boxShadow: "-6px 8px 18px rgba(4, 16, 8, 0.38)",
                  }}
                />

                {/* Right Paper Stack Slab */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 bottom-3 right-0 rounded-r-[6px] transition-opacity duration-500"
                  style={{
                    width: `${Math.max(4, Math.round(12 * (0.25 + 0.75 * rightStackRatio)))}px`,
                    transform: "translateX(4px)",
                    opacity: isClosedBack ? 0 : 0.95,
                    background:
                      "repeating-linear-gradient(90deg, #FAF8F2 0px, #EDE7DA 1.5px, #C7BFAE 2px, #FAF8F2 3px)",
                    boxShadow: "8px 10px 20px rgba(4, 16, 8, 0.38)",
                  }}
                />
              </>
            )}

            {/* Peeking "HELLO 7TH ARCHIVE" Studio Tag Behind Closed Front Cover */}
            {!isPortrait && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-10 -right-11 w-22 h-14 rounded-md border-2 border-[#C83E2B] bg-[#FAF8F2] shadow-md rotate-[10deg] transition-opacity duration-500 flex flex-col overflow-hidden"
                style={{
                  opacity: isClosedFront ? 0.96 : 0,
                }}
              >
                <div className="bg-[#C83E2B] text-[#FAF8F2] text-[6.5px] font-mono font-bold text-center tracking-widest py-0.5">
                  HELLO
                </div>
                <div className="flex-1 flex items-center justify-center text-[8.5px] font-bold text-[#171613] pl-1.5 text-center leading-tight">
                  7TH ARCHIVE
                </div>
              </div>
            )}

            {/* Right-Edge Quick Chapter Index Tabs (Visible on Open Spreads) */}
            {!isPortrait && (
              <div
                className="absolute inset-y-4 -right-14 w-16 flex flex-col justify-between py-2 z-30 transition-opacity duration-500"
                style={{
                  opacity: isOpenSpread ? 1 : 0,
                  pointerEvents: isOpenSpread ? "auto" : "none",
                }}
              >
                {RIGHT_EDGE_TABS.map((tab) => {
                  const isActive = stageIndex === tab.stage;
                  return (
                    <button
                      key={tab.stage}
                      type="button"
                      onClick={() => flipToStage(tab.stage)}
                      title={`Jump to ${tab.label}`}
                      aria-label={`Jump to ${tab.label}`}
                      className={`w-full text-right pr-2 pl-2.5 py-0.5 rounded-r-md border border-l-0 text-[8.5px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#B96535] text-[#FAF8F2] border-[#8C431C] translate-x-1 shadow-sm"
                          : "bg-[#FAF8F2]/95 text-[#171613]/78 border-[#171613]/15 hover:translate-x-1.5 hover:text-[#B96535]"
                      }`}
                    >
                      {tab.shortTag}
                    </button>
                  );
                })}
              </div>
            )}

            {/* REAL STPAGEFLIP ENGINE HOST */}
            <div
              ref={stageHostRef}
              data-testid="stpageflip-book-stage"
              className="relative z-10 w-full h-full"
            />

            {/* Full-Spread Cinema Video Overlay when user clicks "Play Video" */}
            {expandedChapter && !isPortrait && (
              <div
                role="region"
                aria-label={`${expandedChapter.showcase.projectTitle} Cinema Playback`}
                className="absolute inset-1.5 sm:inset-2 z-40 rounded-xl border border-[#171613]/15 bg-[#FAF8F2] shadow-2xl p-4 sm:p-6 flex flex-col animate-in fade-in duration-500"
              >
                <div className="flex-1 min-h-0">
                  <ProjectShowcase
                    chapter={expandedChapter}
                    isExpanded={true}
                    autoStart={true}
                    onOpenModal={onInspectChapter}
                    onExpandChange={(stillExpanded) => {
                      if (!stillExpanded) setExpandedChapter(null);
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedChapter(null)}
                  aria-label="Close expanded video playback"
                  className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-[#171613] text-[#FAF8F2] shadow-lg flex items-center justify-center hover:bg-[#B96535] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Desktop Finale Card ("What Will We Create Next?") beside Closed Back Cover */}
            {!isPortrait && isClosedBack && !isFlipping && (
              <div
                className="absolute inset-y-1.5 right-0 w-[46%] z-30 rounded-xl border border-[#171613]/14 bg-[#FAF4E8] shadow-2xl p-6 lg:p-7 flex flex-col justify-between overflow-hidden transition-all duration-700"
              >
                <LeafShadowLayer surface="page-right" />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#B96535]">
                      {PORTFOLIO_CONFIG.contact.closingCard.sublabel}
                    </div>
                    <h3
                      className="mt-1 text-2xl lg:text-[26px] font-medium text-[#171613] leading-tight"
                      style={{ fontFamily: "var(--font-serif-editorial)" }}
                    >
                      {PORTFOLIO_CONFIG.contact.closingCard.eyebrow}
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#171613]/55">
                    {PORTFOLIO_CONFIG.year}
                  </span>
                </div>

                {/* Dot-Matrix Emblem */}
                <div className="relative z-10 my-auto py-3 flex items-center justify-center">
                  <div
                    className="grid gap-[4px]"
                    style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}
                    aria-hidden="true"
                  >
                    {FINALE_MATRIX.flatMap((row, r) =>
                      row.split("").map((cell, c) => (
                        <span
                          key={`${r}-${c}`}
                          className={`block w-[5.5px] h-[5.5px] rounded-full ${
                            cell === "1" ? "bg-[#171613]" : "bg-[#171613]/10"
                          }`}
                        />
                      ))
                    )}
                  </div>
                </div>

                <div className="relative z-10 space-y-2">
                  {onNavigateBook ? (
                    <button
                      type="button"
                      onClick={() => onNavigateBook("service")}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#171613] text-[#FAF8F2] text-xs font-medium hover:bg-[#B96535] transition-colors cursor-pointer"
                    >
                      <span>Book a Creative Service</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <a
                      href={`mailto:${PORTFOLIO_CONFIG.contact.email}`}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#171613] text-[#FAF8F2] text-xs font-medium hover:bg-[#B96535] transition-colors"
                    >
                      <span>{PORTFOLIO_CONFIG.contact.closingCard.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  )}

                  {onNavigateBook && (
                    <button
                      type="button"
                      onClick={() => onNavigateBook("meeting")}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#B96535] text-[#FAF8F2] text-xs font-medium hover:bg-[#8C431C] transition-colors cursor-pointer"
                    >
                      <span>Book a Meet (Google Meet Enquiry)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => flipToStage(0)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#171613]/15 bg-[#FAF8F2] text-[#171613] text-xs font-medium hover:border-[#B96535] hover:text-[#B96535] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{PORTFOLIO_CONFIG.contact.closingCard.reopenLabel}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Compact Quick Booking Actions When Resting on Back Cover */}
        {isPortrait && isClosedBack && !isFlipping && (
          <div className="mt-3 w-full max-w-[350px] rounded-xl bg-[#FAF4E8]/95 border border-[#171613]/15 p-3 shadow-xl flex flex-wrap items-center justify-between gap-2 z-30">
            {onNavigateBook && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateBook("service")}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#171613] text-[#FAF8F2] text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Book Now
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateBook("meeting")}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#B96535] text-[#FAF8F2] text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Book a Meet
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => flipToStage(0)}
              className="px-3 py-2 rounded-lg border border-[#171613]/15 bg-[#FAF8F2] text-[#171613] text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              Reopen
            </button>
          </div>
        )}

        {/* Mobile Expanded Showcase Overlay when Play Video is tapped inside Portrait StPageFlip */}
        {expandedChapter && isPortrait && (
          <div
            role="region"
            aria-label={`${expandedChapter.showcase.projectTitle} Playback`}
            className="fixed inset-x-3 top-14 bottom-16 z-50 rounded-xl border border-[#171613]/18 bg-[#FAF8F2] shadow-2xl p-4 flex flex-col"
          >
            <div className="flex-1 min-h-0">
              <ProjectShowcase
                chapter={expandedChapter}
                isExpanded={true}
                autoStart={true}
                onOpenModal={onInspectChapter}
                onExpandChange={(stillExpanded) => {
                  if (!stillExpanded) setExpandedChapter(null);
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => setExpandedChapter(null)}
              aria-label="Close video view"
              className="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full bg-[#171613] text-[#FAF8F2] shadow-lg flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* React-Rendered StPageFlip HTML Page Pool (22 physical pages: Hard Cover -> 20 Soft Pages -> Hard Back Cover) */}
        <div ref={pagesPoolRef} className="hidden" aria-hidden="true">
          {/* Index 0 — HARD Front Burnt-Orange Leather Cover */}
          <div
            className="st-book-page st-cover-front bg-[#B96535] rounded-r-[14px] rounded-l-[4px] overflow-hidden shadow-xl"
            data-density="hard"
          >
            <BookCover side="front" />
          </div>

          {/* Indices 1..20 — SOFT Curving Interior Portfolio Pages */}
          {spreadIndices.flatMap((spreadIdx) => [
            <div
              key={`pg-left-${spreadIdx}`}
              className="st-book-page st-soft-left bg-[#FAF8F2] overflow-hidden border-r border-[#171613]/10"
              data-density="soft"
            >
              <BookPage
                spreadIndex={spreadIdx}
                side="left"
                onJumpToStage={flipToStage}
                onInspectChapter={onInspectChapter}
                onNavigateBook={onNavigateBook}
              />
            </div>,
            <div
              key={`pg-right-${spreadIdx}`}
              className="st-book-page st-soft-right bg-[#FAF8F2] overflow-hidden border-l border-[#171613]/10"
              data-density="soft"
            >
              <BookPage
                spreadIndex={spreadIdx}
                side="right"
                onJumpToStage={flipToStage}
                onInspectChapter={onInspectChapter}
                onOpenExpandedVideo={(chapter) => setExpandedChapter(chapter)}
                onNavigateBook={onNavigateBook}
              />
            </div>,
          ])}

          {/* Index 21 — HARD Back Burnt-Orange Leather Cover */}
          <div
            className="st-book-page st-cover-back bg-[#B96535] rounded-l-[14px] rounded-r-[4px] overflow-hidden shadow-xl"
            data-density="hard"
          >
            <BookCover side="back" />
          </div>
        </div>
      </div>
    );
  }
);
