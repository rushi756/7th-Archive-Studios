export interface CanopyTextures {
  farShadowUrl: string;
  midShadowUrl: string;
  bookShadowUrl: string;
  foregroundCanopyUrl: string;
}

let cachedTextures: CanopyTextures | null = null;

/**
 * Deterministic PRNG so botanical leaf clusters look organic and consistent across renders.
 */
function createSeededRandom(seed = 202608) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

interface Point2D {
  x: number;
  y: number;
}

function cubicBezier(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D, t: number): Point2D {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function drawTaperedBranch(
  ctx: CanvasRenderingContext2D,
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  wStart: number,
  wEnd: number,
  color: string
) {
  const steps = 20;
  const leftEdge: Point2D[] = [];
  const rightEdge: Point2D[] = [];
  let prev = p0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = cubicBezier(p0, p1, p2, p3, t);
    const nextPt = i < steps ? cubicBezier(p0, p1, p2, p3, Math.min(1, t + 0.02)) : pt;
    const dx = (i < steps ? nextPt.x - pt.x : pt.x - prev.x) || 0.001;
    const dy = (i < steps ? nextPt.y - pt.y : pt.y - prev.y) || 0.001;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const halfW = (wStart + (wEnd - wStart) * t) * 0.5;
    leftEdge.push({ x: pt.x + nx * halfW, y: pt.y + ny * halfW });
    rightEdge.push({ x: pt.x - nx * halfW, y: pt.y - ny * halfW });
    prev = pt;
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
  for (let i = 1; i < leftEdge.length; i++) {
    ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
  }
  for (let i = rightEdge.length - 1; i >= 0; i--) {
    ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws a physically connected botanical leaf + petiole stem attached to a twig anchor.
 */
function drawConnectedLeaf(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  angleRad: number,
  length: number,
  width: number,
  petioleLen: number,
  curvature: number,
  color: string,
  rimHighlightColor?: string
) {
  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.rotate(angleRad);

  // Connecting woody/green petiole stem
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.8, width * 0.09);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(petioleLen * 0.5, curvature * 2.5, petioleLen, 0);
  ctx.stroke();

  // Tapered botanical blade starting right at the end of the petiole
  ctx.translate(petioleLen, 0);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    length * 0.24,
    -width * (0.58 + curvature * 0.08),
    length * 0.72,
    -width * (0.42 - curvature * 0.06),
    length,
    curvature * 4
  );
  ctx.bezierCurveTo(
    length * 0.7,
    width * (0.44 + curvature * 0.06),
    length * 0.24,
    width * (0.56 - curvature * 0.08),
    0,
    0
  );
  ctx.closePath();
  ctx.fill();

  // Subtle upper-right sunlight rim / midrib for foreground botanical depth
  if (rimHighlightColor) {
    ctx.strokeStyle = rimHighlightColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(length * 0.52, curvature * 1.4, length * 0.9, curvature * 3.5);
    ctx.stroke();
  }

  ctx.restore();
}

interface BoughSpec {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  wStart: number;
  wEnd: number;
  leavesAlong: number;
  leafScale: number;
}

/**
 * Generates coherent upper-right sunlight canopy textures once and caches them in memory.
 * Sunlight direction: upper-right -> bottom-left (vector ~[-0.72, +0.69]).
 */
export function getCanopyTextures(): CanopyTextures {
  if (cachedTextures) return cachedTextures;
  if (typeof document === "undefined") {
    return {
      farShadowUrl: "",
      midShadowUrl: "",
      bookShadowUrl: "",
      foregroundCanopyUrl: "",
    };
  }

  const W = 960;
  const H = 600;
  const sx = W / 1280;
  const sy = H / 800;

  // Connected botanical branch skeleton entering primarily from upper-right sunlight edge
  // plus soft peripheral canopy boughs sweeping left & lower-right with sunlit gaps in center.
  const midBoughs: BoughSpec[] = [
    // Primary upper-right main bough sweeping diagonally down-left across mat & cover top-right
    {
      p0: { x: 1320 * sx, y: -30 * sy },
      p1: { x: 1120 * sx, y: 110 * sy },
      p2: { x: 890 * sx, y: 210 * sy },
      p3: { x: 640 * sx, y: 315 * sy },
      wStart: 17,
      wEnd: 3.5,
      leavesAlong: 18,
      leafScale: 0.82,
    },
    // Secondary branch splitting down into upper-right quadrant
    {
      p0: { x: 1130 * sx, y: 95 * sy },
      p1: { x: 1090 * sx, y: 245 * sy },
      p2: { x: 1015 * sx, y: 380 * sy },
      p3: { x: 910 * sx, y: 495 * sy },
      wStart: 10,
      wEnd: 2.8,
      leavesAlong: 15,
      leafScale: 0.74,
    },
    // Upper canopy overhang reaching over center-top
    {
      p0: { x: 1190 * sx, y: -45 * sy },
      p1: { x: 980 * sx, y: 25 * sy },
      p2: { x: 760 * sx, y: 85 * sy },
      p3: { x: 525 * sx, y: 175 * sy },
      wStart: 11,
      wEnd: 2.6,
      leavesAlong: 14,
      leafScale: 0.72,
    },
    // Mid-right dappled spray crossing center-right of book
    {
      p0: { x: 1325 * sx, y: 295 * sy },
      p1: { x: 1165 * sx, y: 365 * sy },
      p2: { x: 1015 * sx, y: 455 * sy },
      p3: { x: 860 * sx, y: 565 * sy },
      wStart: 10.5,
      wEnd: 2.8,
      leavesAlong: 13,
      leafScale: 0.76,
    },
    // Lower-right sweeping twig reaching across bottom-right book corner
    {
      p0: { x: 1320 * sx, y: 650 * sy },
      p1: { x: 1165 * sx, y: 625 * sy },
      p2: { x: 1010 * sx, y: 640 * sy },
      p3: { x: 855 * sx, y: 695 * sy },
      wStart: 10,
      wEnd: 2.5,
      leavesAlong: 12,
      leafScale: 0.7,
    },
    // Balancing upper-left peripheral branch cast from overhanging outer tree limb
    {
      p0: { x: -35 * sx, y: 85 * sy },
      p1: { x: 120 * sx, y: 145 * sy },
      p2: { x: 265 * sx, y: 215 * sy },
      p3: { x: 405 * sx, y: 315 * sy },
      wStart: 10.5,
      wEnd: 2.6,
      leavesAlong: 12,
      leafScale: 0.7,
    },
    // Lower-left cast sprig balancing diagonal composition
    {
      p0: { x: -35 * sx, y: 690 * sy },
      p1: { x: 105 * sx, y: 640 * sy },
      p2: { x: 245 * sx, y: 615 * sy },
      p3: { x: 375 * sx, y: 635 * sy },
      wStart: 9,
      wEnd: 2.4,
      leavesAlong: 10,
      leafScale: 0.67,
    },
  ];

  const drawCanopySet = (
    ctx: CanvasRenderingContext2D,
    branchColor: string,
    leafColor: string,
    rimColor?: string
  ) => {
    const rand = createSeededRandom(442026);
    midBoughs.forEach((b, bIdx) => {
      drawTaperedBranch(ctx, b.p0, b.p1, b.p2, b.p3, b.wStart, b.wEnd, branchColor);

      const tangent = {
        x: b.p3.x - b.p0.x,
        y: b.p3.y - b.p0.y,
      };
      const baseAngle = Math.atan2(tangent.y, tangent.x);

      for (let i = 0; i < b.leavesAlong; i++) {
        const t = 0.14 + (i / Math.max(1, b.leavesAlong - 1)) * 0.84;
        const anchor = cubicBezier(b.p0, b.p1, b.p2, b.p3, t);
        const side = i % 2 === 0 ? 1 : -1;
        const jitterAngle = (rand() - 0.5) * 0.42;
        const leafAngle = baseAngle + side * (0.58 + rand() * 0.46) + jitterAngle;

        const tipScale = 1 - t * 0.25;
        const len = (56 + rand() * 38) * b.leafScale * tipScale;
        const wid = len * (0.31 + rand() * 0.12);
        const petiole = (10 + rand() * 11) * sx;
        const curve = (rand() - 0.5) * 1.4;

        drawConnectedLeaf(
          ctx,
          anchor.x,
          anchor.y,
          leafAngle,
          len,
          wid,
          petiole,
          curve,
          leafColor,
          rimColor
        );

        if (i === b.leavesAlong - 1 || (bIdx < 3 && i % 4 === 2)) {
          const twinAngle = leafAngle + side * -0.48;
          drawConnectedLeaf(
            ctx,
            anchor.x,
            anchor.y,
            twinAngle,
            len * 0.82,
            wid * 0.84,
            petiole * 0.9,
            -curve,
            leafColor,
            rimColor
          );
        }
      }
    });
  };

  // 1. Far Canopy Soft Diffused Penumbra Texture
  // Draw at 240x150 then smoothly upscale to 480x300 (zero ctx.filter readback stall!)
  const farSmall = document.createElement("canvas");
  farSmall.width = 240;
  farSmall.height = 150;
  const farSmallCtx = farSmall.getContext("2d");
  if (farSmallCtx) {
    farSmallCtx.scale(240 / W, 150 / H);
    farSmallCtx.globalAlpha = 0.72;
    farSmallCtx.translate(-11, 11);
    drawCanopySet(farSmallCtx, "rgba(7, 24, 13, 0.92)", "rgba(7, 24, 13, 0.88)");
  }

  const farCanvas = document.createElement("canvas");
  farCanvas.width = 480;
  farCanvas.height = 300;
  const farCtx = farCanvas.getContext("2d");
  if (farCtx) {
    farCtx.imageSmoothingEnabled = true;
    farCtx.imageSmoothingQuality = "high";
    // Three slight offsets mimic an optical Gaussian penumbra in <1ms
    const offsets: Array<[number, number, number]> = [
      [0, 0, 0.45],
      [-5, 4, 0.25],
      [5, -4, 0.25],
      [3, 5, 0.2],
    ];
    for (const [ox, oy, alpha] of offsets) {
      farCtx.globalAlpha = alpha;
      farCtx.drawImage(farSmall, ox, oy, 480, 300);
    }
  }

  // 2. Midground Connected Branch + Stem + Leaf Contact Shadow Texture (480x300 fast soft edge)
  const midCanvas = document.createElement("canvas");
  midCanvas.width = 480;
  midCanvas.height = 300;
  const midCtx = midCanvas.getContext("2d");
  if (midCtx) {
    midCtx.imageSmoothingEnabled = true;
    midCtx.imageSmoothingQuality = "high";
    // Subtle soft penumbra halo underneath crisp botanical leaves
    midCtx.save();
    midCtx.globalAlpha = 0.26;
    midCtx.drawImage(farSmall, -2, 2, 484, 302);
    midCtx.restore();

    midCtx.save();
    midCtx.scale(480 / W, 300 / H);
    midCtx.globalAlpha = 0.78;
    drawCanopySet(midCtx, "rgba(10, 30, 17, 0.95)", "rgba(10, 30, 17, 0.85)");
    midCtx.restore();
  }

  // 3. Single Pre-Composited Book/Cover Shadow Texture (lightweight 480x300)
  const bookCanvas = document.createElement("canvas");
  bookCanvas.width = 480;
  bookCanvas.height = 300;
  const bookCtx = bookCanvas.getContext("2d");
  if (bookCtx) {
    bookCtx.globalAlpha = 0.56;
    bookCtx.drawImage(farCanvas, 0, 0, 480, 300);
    bookCtx.globalAlpha = 0.72;
    bookCtx.drawImage(midCanvas, 0, 0, 480, 300);
  }

  // 4. Foreground Upper-Right Tree Bough & Leaves (640x400 crisp botanical leaves, soft edge)
  const fgCanvas = document.createElement("canvas");
  fgCanvas.width = 640;
  fgCanvas.height = 400;
  const fgCtx = fgCanvas.getContext("2d");
  if (fgCtx) {
    const fgRand = createSeededRandom(881024);
    fgCtx.scale(640 / W, 400 / H);
    const fgBoughs: BoughSpec[] = [
      {
        p0: { x: 1320 * sx, y: -20 * sy },
        p1: { x: 1185 * sx, y: 45 * sy },
        p2: { x: 1065 * sx, y: 120 * sy },
        p3: { x: 950 * sx, y: 190 * sy },
        wStart: 16,
        wEnd: 4,
        leavesAlong: 13,
        leafScale: 0.88,
      },
      {
        p0: { x: 1255 * sx, y: 65 * sy },
        p1: { x: 1190 * sx, y: 175 * sy },
        p2: { x: 1140 * sx, y: 270 * sy },
        p3: { x: 1070 * sx, y: 365 * sy },
        wStart: 11,
        wEnd: 3.2,
        leavesAlong: 10,
        leafScale: 0.8,
      },
    ];
    fgBoughs.forEach((b) => {
      drawTaperedBranch(fgCtx, b.p0, b.p1, b.p2, b.p3, b.wStart, b.wEnd, "#132917");
      const baseAngle = Math.atan2(b.p3.y - b.p0.y, b.p3.x - b.p0.x);
      for (let i = 0; i < b.leavesAlong; i++) {
        const t = 0.16 + (i / Math.max(1, b.leavesAlong - 1)) * 0.82;
        const anchor = cubicBezier(b.p0, b.p1, b.p2, b.p3, t);
        const side = i % 2 === 0 ? 1 : -1;
        const leafAngle = baseAngle + side * (0.52 + fgRand() * 0.45);
        const len = (68 + fgRand() * 34) * b.leafScale * (1 - t * 0.2);
        const wid = len * 0.34;
        drawConnectedLeaf(
          fgCtx,
          anchor.x,
          anchor.y,
          leafAngle,
          len,
          wid,
          9,
          (fgRand() - 0.5) * 1.2,
          i % 3 === 0 ? "#1D4424" : "#122C18",
          "rgba(182, 212, 134, 0.32)"
        );
      }
    });
  }

  cachedTextures = {
    farShadowUrl: farCanvas.toDataURL("image/png"),
    midShadowUrl: midCanvas.toDataURL("image/png"),
    bookShadowUrl: bookCanvas.toDataURL("image/png"),
    foregroundCanopyUrl: fgCanvas.toDataURL("image/png"),
  };

  return cachedTextures;
}
