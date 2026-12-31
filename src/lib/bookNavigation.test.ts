import test from "node:test";
import assert from "node:assert/strict";
import {
  BOOK_TIMING_MS,
  TOTAL_BOOK_SPREADS,
  TOTAL_ST_PAGES,
  buildBookProgressState,
  evaluateBookWheelGesture,
  getBookThicknessRatios,
  getStFlipTimeSetting,
  stageToStPageIndex,
  stageToTimeline,
  stPageIndexToStage,
  stepStage,
} from "./bookNavigation";

test("stage <-> StPageFlip index mapping preserves cover, 10 spreads, and back cover", () => {
  assert.equal(TOTAL_ST_PAGES, 22);
  assert.equal(stageToStPageIndex(-1), 0);
  assert.equal(stageToStPageIndex(0), 1);
  assert.equal(stageToStPageIndex(1), 3);
  assert.equal(stageToStPageIndex(2), 5);
  assert.equal(stageToStPageIndex(9), 19);
  assert.equal(stageToStPageIndex(TOTAL_BOOK_SPREADS), 21);

  assert.equal(stPageIndexToStage(0), -1);
  assert.equal(stPageIndexToStage(1), 0);
  assert.equal(stPageIndexToStage(2), 0);
  assert.equal(stPageIndexToStage(3), 1);
  assert.equal(stPageIndexToStage(4), 1);
  assert.equal(stPageIndexToStage(5), 2);
  assert.equal(stPageIndexToStage(6), 2);
  assert.equal(stPageIndexToStage(19), 9);
  assert.equal(stPageIndexToStage(20), 9);
  assert.equal(stPageIndexToStage(21), TOTAL_BOOK_SPREADS);
});

test("buildBookProgressState resolves discrete cover, interior, and finale states cleanly", () => {
  const closed = buildBookProgressState(-1, false);
  assert.equal(closed.stageIndex, -1);
  assert.equal(closed.coverOpen, 0);
  assert.equal(closed.backClosed, 0);
  assert.equal(closed.stPageIndex, 0);

  const spread2 = buildBookProgressState(2, true);
  assert.equal(spread2.activeSpread, 2);
  assert.equal(spread2.coverOpen, 1);
  assert.equal(spread2.backClosed, 0);
  assert.equal(spread2.isFlipping, true);
  assert.equal(spread2.stPageIndex, 5);

  const finale = buildBookProgressState(TOTAL_BOOK_SPREADS, false);
  assert.equal(finale.backClosed, 1);
  assert.equal(finale.stPageIndex, 21);
});

test("cover transitions use slower hardcover cadence than internal soft page turns", () => {
  const coverOpenMs = getStFlipTimeSetting(-1, 0);
  const softTurnMs = getStFlipTimeSetting(1, 2);
  const coverCloseMs = getStFlipTimeSetting(9, 10);

  assert.equal(coverOpenMs, BOOK_TIMING_MS.coverFlipSetting);
  assert.equal(coverCloseMs, BOOK_TIMING_MS.coverFlipSetting);
  assert.equal(softTurnMs, BOOK_TIMING_MS.softFlipSetting);
  assert.ok(coverOpenMs > softTurnMs);
});

test("evaluateBookWheelGesture locks bursts and exits cleanly at cover and finale bounds", () => {
  // Scrolling down while at closed cover opens book (1 flip)
  assert.equal(
    evaluateBookWheelGesture({
      rectTop: 0,
      rectBottom: 900,
      viewportHeight: 900,
      deltaY: 80,
      stageIndex: -1,
      isBusy: false,
    }),
    "flip-next"
  );

  // Additional wheel ticks while StPageFlip is busy must be consumed without queueing multi-page skips
  assert.equal(
    evaluateBookWheelGesture({
      rectTop: 0,
      rectBottom: 900,
      viewportHeight: 900,
      deltaY: 120,
      stageIndex: 0,
      isBusy: true,
    }),
    "consume-locked"
  );

  // Scrolling up at Front Cover passes control back to page (scrolls up into Hero)
  assert.equal(
    evaluateBookWheelGesture({
      rectTop: 0,
      rectBottom: 900,
      viewportHeight: 900,
      deltaY: -60,
      stageIndex: -1,
      isBusy: false,
    }),
    "pass"
  );

  // Scrolling down at Back Cover / Finale passes control to scroll down into Closing Sphere
  assert.equal(
    evaluateBookWheelGesture({
      rectTop: 0,
      rectBottom: 900,
      viewportHeight: 900,
      deltaY: 60,
      stageIndex: TOTAL_BOOK_SPREADS,
      isBusy: false,
    }),
    "pass"
  );

  // Outside book viewport zone -> never intercept scroll
  assert.equal(
    evaluateBookWheelGesture({
      rectTop: 420,
      rectBottom: 1320,
      viewportHeight: 900,
      deltaY: 100,
      stageIndex: 1,
      isBusy: false,
    }),
    "pass"
  );
});

test("stageToTimeline, stepStage, and getBookThicknessRatios remain bounded", () => {
  assert.equal(stageToTimeline(-1), 0);
  assert.equal(stageToTimeline(0), 1);
  assert.equal(stageToTimeline(TOTAL_BOOK_SPREADS), TOTAL_BOOK_SPREADS + 1);
  assert.equal(stepStage(-1, -1), -1);
  assert.equal(stepStage(TOTAL_BOOK_SPREADS, 1), TOTAL_BOOK_SPREADS);

  for (const t of [1, 3.5, 6, 9]) {
    const { leftStackRatio, rightStackRatio } = getBookThicknessRatios(t);
    assert.ok(Math.abs(leftStackRatio + rightStackRatio - 1) < 1e-6);
  }
});
