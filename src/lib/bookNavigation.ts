export interface BookProgressState {
  /** Discrete stage index: -1 = closed front cover, 0..totalSpreads-1 = open spread, totalSpreads = closed back cover & finale */
  stageIndex: number;
  /** Active visible spread index in [0, totalSpreads - 1] */
  activeSpread: number;
  /** 0 = closed front cover, 1 = open */
  coverOpen: number;
  /** 0 = interior open, 1 = closed back cover / finale */
  backClosed: number;
  /** Current StPageFlip page index (0..19) */
  stPageIndex: number;
  /** Continuous timeline value [0..totalSpreads+1] */
  timeline: number;
  /** True while StPageFlip is actively flipping/curling a page */
  isFlipping: boolean;
}

export const TOTAL_BOOK_SPREADS = 10;
export const TOTAL_ST_PAGES = TOTAL_BOOK_SPREADS * 2 + 2; // 22: 0 cover + 1..20 pages + 21 back cover

export const BOOK_TIMING_MS = {
  entranceDuration: 1400,
  coverFlipSetting: 2050, // yields ~1550-1700ms actual cover swing in StPageFlip
  softFlipSetting: 1800,  // yields ~1350-1480ms actual soft page turn in StPageFlip
  paperSettleCooldown: 280,
  sectionScrollDuration: 920,
} as const;

export function clampStageIndex(stageIndex: number, totalSpreads = TOTAL_BOOK_SPREADS): number {
  const safe = Number.isFinite(stageIndex) ? Math.round(stageIndex) : -1;
  return Math.min(totalSpreads, Math.max(-1, safe));
}

export function clampTimeline(value: number, totalSpreads = TOTAL_BOOK_SPREADS): number {
  const max = totalSpreads + 1;
  return Math.min(max, Math.max(0, Number.isFinite(value) ? value : 0));
}

export function stageToTimeline(stageIndex: number, totalSpreads = TOTAL_BOOK_SPREADS): number {
  const clamped = clampStageIndex(stageIndex, totalSpreads);
  if (clamped <= -1) return 0;
  if (clamped >= totalSpreads) return totalSpreads + 1;
  return clamped + 1;
}

export function stepStage(
  currentStage: number,
  delta: number,
  totalSpreads = TOTAL_BOOK_SPREADS
): number {
  return clampStageIndex(currentStage + delta, totalSpreads);
}

/**
 * Maps discrete portfolio stage (-1..10) to StPageFlip page index (0..21).
 * Layout with `showCover: true`:
 * - 0: Hard Front Cover (alone)
 * - 1..2: Spread 0 (ABOUT US | WHO WE ARE)
 * - 3..4: Spread 1 (OUR CREATIVE SKILLS | WHAT WE CREATE)
 * - 5..6: Spread 2 (OUR SERVICES)
 * - ...
 * - 19..20: Spread 9 (Summary | Contact)
 * - 21: Hard Back Cover (alone)
 */
export function stageToStPageIndex(stageIndex: number, totalSpreads = TOTAL_BOOK_SPREADS): number {
  const clamped = clampStageIndex(stageIndex, totalSpreads);
  if (clamped <= -1) return 0;
  if (clamped >= totalSpreads) return totalSpreads * 2 + 1;
  return clamped * 2 + 1;
}

/**
 * Maps StPageFlip current page index (0..21) back to discrete stage (-1..10).
 */
export function stPageIndexToStage(pageIndex: number, totalSpreads = TOTAL_BOOK_SPREADS): number {
  const maxPage = totalSpreads * 2 + 1;
  const safe = Math.min(maxPage, Math.max(0, Math.round(Number.isFinite(pageIndex) ? pageIndex : 0)));
  if (safe === 0) return -1;
  if (safe >= maxPage) return totalSpreads;
  return Math.min(totalSpreads - 1, Math.floor((safe - 1) / 2));
}

export function buildBookProgressState(
  stageIndex: number,
  isFlipping = false,
  stPageIndexOverride?: number,
  totalSpreads = TOTAL_BOOK_SPREADS
): BookProgressState {
  const clamped = clampStageIndex(stageIndex, totalSpreads);
  const stPageIndex =
    typeof stPageIndexOverride === "number"
      ? Math.max(0, Math.min(totalSpreads * 2 + 1, stPageIndexOverride))
      : stageToStPageIndex(clamped, totalSpreads);

  return {
    stageIndex: clamped,
    activeSpread: clamped <= -1 ? 0 : clamped >= totalSpreads ? totalSpreads - 1 : clamped,
    coverOpen: clamped >= 0 ? 1 : 0,
    backClosed: clamped >= totalSpreads ? 1 : 0,
    stPageIndex,
    timeline: stageToTimeline(clamped, totalSpreads),
    isFlipping,
  };
}

export function isCoverTransition(
  fromStage: number,
  toStage: number,
  totalSpreads = TOTAL_BOOK_SPREADS
): boolean {
  return (
    fromStage === -1 ||
    toStage === -1 ||
    fromStage === totalSpreads ||
    toStage === totalSpreads
  );
}

export function getStFlipTimeSetting(
  fromStage: number,
  toStage: number,
  totalSpreads = TOTAL_BOOK_SPREADS
): number {
  return isCoverTransition(fromStage, toStage, totalSpreads)
    ? BOOK_TIMING_MS.coverFlipSetting
    : BOOK_TIMING_MS.softFlipSetting;
}

export function getBookThicknessRatios(timeline: number, totalSpreads = TOTAL_BOOK_SPREADS) {
  const t = clampTimeline(timeline, totalSpreads);
  const progress = Math.min(1, Math.max(0, (t - 1) / Math.max(1, totalSpreads - 1)));
  return {
    leftStackRatio: progress,
    rightStackRatio: 1 - progress,
  };
}

export interface WheelControlInput {
  rectTop: number;
  rectBottom: number;
  viewportHeight: number;
  deltaY: number;
  stageIndex: number;
  totalSpreads?: number;
  isBusy: boolean;
}

export type WheelControlDecision = "pass" | "consume-locked" | "flip-next" | "flip-prev";

/**
 * Pure gesture gate ensuring:
 * 1. Only active when `#portfolio-book` fills the viewport.
 * 2. Lets natural scroll exit upward at Front Cover (-1) and downward at Back Cover (9).
 * 3. Consumes wheel while a StPageFlip turn or settle cooldown is active so a quick scroll
 *    never skips multiple spreads in one burst.
 */
export function evaluateBookWheelGesture({
  rectTop,
  rectBottom,
  viewportHeight,
  deltaY,
  stageIndex,
  totalSpreads = TOTAL_BOOK_SPREADS,
  isBusy,
}: WheelControlInput): WheelControlDecision {
  if (Math.abs(deltaY) < 2) return "pass";

  // Must substantially occupy the viewport before intercepting wheel gestures
  const tolerance = Math.min(96, Math.round(viewportHeight * 0.12));
  const inBookZone = rectTop <= tolerance && rectBottom >= viewportHeight - tolerance;
  if (!inBookZone) return "pass";

  if (deltaY > 0) {
    if (stageIndex >= totalSpreads) return "pass"; // Already at Finale -> allow scrolling down to Closing Sphere
    return isBusy ? "consume-locked" : "flip-next";
  }

  // deltaY < 0
  if (stageIndex <= -1) return "pass"; // Already at Front Cover -> allow scrolling up to Hero
  return isBusy ? "consume-locked" : "flip-prev";
}
