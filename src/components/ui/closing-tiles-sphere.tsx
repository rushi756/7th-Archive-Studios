"use client";

/*
 * MIT License — Adapted from ClosingTilesSphere UI Reference
 * Attribution: Original spherical tile layout & perspective projection architecture
 * preserved and adapted for 7TH ARCHIVE STUDIOS — OUR PORTFOLIO.
 */

import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCw, Sparkles } from "lucide-react";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";
import { PORTFOLIO_CONFIG, type SphereWorkTileItem } from "@/src/data/portfolioData";

export type SphereWorkTile = SphereWorkTileItem;

const DEFAULT_SPHERE_TILES: SphereWorkTile[] = PORTFOLIO_CONFIG.closingSphereTiles;

interface ClosingTilesSphereProps {
  onBookMeet: () => void;
  onBookService: () => void;
  onInspectChapterStage?: (stageIndex: number) => void;
  tiles?: SphereWorkTile[];
  rotationSpeed?: number;
  perspective?: number;
  backgroundClassName?: string;
}

interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

function buildFibonacciSpherePoints(count: number): SpherePoint[] {
  const pts: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / Math.max(1, count)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push({
      x: Math.cos(theta) * radiusAtY,
      y: y * 0.78,
      z: Math.sin(theta) * radiusAtY,
    });
  }
  return pts;
}

export function ClosingTilesSphere({
  onBookMeet,
  onBookService,
  onInspectChapterStage,
  tiles = DEFAULT_SPHERE_TILES,
  rotationSpeed = 0.22,
  perspective = 1100,
  backgroundClassName = "bg-[#05060A] text-white",
}: ClosingTilesSphereProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selectedTile, setSelectedTile] = useState<SphereWorkTile>(tiles[0]);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const yawRef = useRef(0.35);
  const pitchRef = useRef(0.14);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const pointsRef = useRef<SpherePoint[]>(buildFibonacciSpherePoints(tiles.length));

  useEffect(() => {
    pointsRef.current = buildFibonacciSpherePoints(tiles.length);
  }, [tiles.length]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastTs = performance.now();

    const projectTiles = () => {
      const cosY = Math.cos(yawRef.current);
      const sinY = Math.sin(yawRef.current);
      const cosP = Math.cos(pitchRef.current);
      const sinP = Math.sin(pitchRef.current);

      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const radius = isMobile ? 148 : 252;

      pointsRef.current.forEach((pt, idx) => {
        const el = tileRefs.current[idx];
        if (!el) return;

        // Rotate around Y (yaw), then around X (pitch)
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosP - z1 * sinP;
        const z2 = pt.y * sinP + z1 * cosP;

        const screenX = x1 * radius;
        const screenY = y2 * radius;
        const depthNorm = (z2 + 1) * 0.5; // 0 (back) .. 1 (front)
        const scale = 0.62 + depthNorm * 0.52;
        const opacity = 0.28 + depthNorm * 0.72;
        const zIndex = Math.round(10 + depthNorm * 40);

        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(
          1
        )}px, ${(z2 * 95).toFixed(1)}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = String(zIndex);
      });
    };

    projectTiles();
    if (!isVisible || prefersReduced) return;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!isPaused && !dragRef.current.active) {
        yawRef.current += dt * rotationSpeed;
      }
      projectTiles();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible, isPaused, rotationSpeed, tiles.length]);

  return (
    <section
      ref={sectionRef}
      id="closing-sphere"
      aria-label="Closing Creative Archive Sphere"
      className={`relative w-full overflow-hidden py-14 sm:py-20 px-5 sm:px-10 border-t border-white/10 ${backgroundClassName}`}
    >
      {/* Subtle architectural hairline crosshairs in dark obsidian canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center">
        {/* Section Intro */}
        <div className="text-center max-w-2xl space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#42D4E8]">
            {AGENCY_CONFIG.closingSphere.kicker}
          </div>
          <h2
            className="text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.02] text-white"
            style={{ fontFamily: "var(--font-display-agency)", textWrap: "balance" }}
          >
            {AGENCY_CONFIG.closingSphere.heading}
          </h2>
          <p className="text-sm sm:text-base text-white/68 leading-relaxed">
            {AGENCY_CONFIG.closingSphere.description}
          </p>
        </div>

        {/* 3D Rotating Sphere Stage + Live Selected Tile Caption */}
        <div className="mt-8 sm:mt-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive 3D Sphere */}
          <div
            className="lg:col-span-7 relative h-[360px] sm:h-[460px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-pan-y"
            style={{ perspective: `${perspective}px` }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => {
              setIsPaused(false);
              dragRef.current.active = false;
            }}
            onPointerDown={(e) => {
              dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.lastX;
              const dy = e.clientY - dragRef.current.lastY;
              dragRef.current.lastX = e.clientX;
              dragRef.current.lastY = e.clientY;
              yawRef.current += dx * 0.006;
              pitchRef.current = Math.max(-0.55, Math.min(0.55, pitchRef.current - dy * 0.005));
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
            onPointerCancel={() => {
              dragRef.current.active = false;
            }}
          >
            {/* Subtle Equator Halo Ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[260px] sm:w-[420px] h-[260px] sm:h-[420px] rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[190px] sm:w-[310px] h-[190px] sm:h-[310px] rounded-full border border-[#2A44F5]/35"
            />

            <div className="relative flex items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
              {tiles.map((tile, idx) => {
                const isSelected = selectedTile.id === tile.id;
                return (
                  <button
                    key={tile.id}
                    ref={(el) => {
                      tileRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => setSelectedTile(tile)}
                    aria-label={`Inspect ${tile.title} (${tile.category})`}
                    className={`absolute w-24 h-16 sm:w-32 sm:h-22 rounded-lg overflow-hidden border transition-[border-color,box-shadow] duration-200 cursor-pointer bg-[#0E1018] text-left focus-visible:outline-2 focus-visible:outline-[#42D4E8] ${
                      isSelected
                        ? "border-[#42D4E8] ring-2 ring-[#42D4E8]/55 shadow-[0_14px_34px_rgba(42,68,245,0.45)]"
                        : "border-white/18 hover:border-[#42D4E8]/80 shadow-lg"
                    }`}
                  >
                    <img
                      src={tile.image}
                      alt={tile.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                    <div className="absolute bottom-1 left-1.5 right-1.5">
                      <div className="text-[8px] font-mono uppercase tracking-wider text-[#42D4E8] truncate">
                        {tile.category}
                      </div>
                      <div className="text-[10px] font-medium text-white leading-tight truncate">
                        {tile.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Tile Preview Card & Closing CTAs */}
          <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-[#0E1018] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-white/55">
              <span>Selected Preview</span>
              <span className="inline-flex items-center gap-1.5 text-[#42D4E8]">
                <RotateCw className="w-3 h-3" />
                <span>Drag to Orbit</span>
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/12 aspect-[16/10] bg-[#08090E] relative">
              <img
                src={selectedTile.image}
                alt={selectedTile.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#42D4E8]">
                  {selectedTile.category}
                </span>
                {typeof selectedTile.stageIndex === "number" && onInspectChapterStage && (
                  <button
                    type="button"
                    onClick={() => onInspectChapterStage(selectedTile.stageIndex!)}
                    className="text-[11px] font-medium text-white underline underline-offset-4 hover:text-[#42D4E8] cursor-pointer"
                  >
                    Open Project →
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <h3
                className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white leading-snug"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                {selectedTile.title}
              </h3>
              <p className="text-xs sm:text-sm text-white/68 leading-relaxed">
                {selectedTile.caption}
              </p>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={onBookService}
                className="w-full inline-flex items-center justify-between px-5 py-3.5 rounded-full bg-[#2A44F5] text-white text-sm font-semibold tracking-wide hover:bg-[#42D4E8] hover:text-[#0E0F14] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>{AGENCY_CONFIG.closingSphere.primaryCta}</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onBookMeet}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-white/22 text-xs font-semibold uppercase tracking-[0.12em] text-white/92 hover:border-[#42D4E8] hover:text-[#42D4E8] transition-colors cursor-pointer"
              >
                <span>{AGENCY_CONFIG.closingSphere.secondaryCta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
