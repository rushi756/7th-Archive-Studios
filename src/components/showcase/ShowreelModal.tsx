"use client";

import { useEffect, useState } from "react";
import { Pause, Play, X } from "lucide-react";

interface ShowreelFrame {
  label: string;
  title: string;
  tags: string;
  image: string;
}

const REEL_FRAMES: ShowreelFrame[] = [
  {
    label: "01 / 05",
    title: "STUDIO SHOWREEL 2026",
    tags: "MOTION • 3D • DIRECTION",
    image: "/assets/images/agency_showreel_hero.jpg",
  },
  {
    label: "02 / 05",
    title: "GOLDEN HOUR HORIZON",
    tags: "VIDEO • COLOR • SOUND",
    image: "/assets/images/showcase_video_editing_1797585028715.jpg",
  },
  {
    label: "03 / 05",
    title: "NOCTURNE MOTION",
    tags: "REELS • PACING • VFX",
    image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
  },
  {
    label: "04 / 05",
    title: "ORBITAL KINETIC STUDY",
    tags: "3D • MOTION • SHADERS",
    image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
  },
  {
    label: "05 / 05",
    title: "ATELIER WEB SYSTEM",
    tags: "CONCEPT • WEB • DESIGN",
    image: "/assets/images/showcase_web_design_1797585032480.jpg",
  },
];

interface ShowreelModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShowreelModal({ open, onClose }: ShowreelModalProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!open) return;
    setFrameIndex(0);
    setPlaying(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !playing) return;
    const id = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % REEL_FRAMES.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [open, playing]);

  if (!open) return null;

  const active = REEL_FRAMES[frameIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Showreel Preview"
      className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl aspect-[16/9] rounded-[24px] sm:rounded-[32px] overflow-hidden bg-[#08090D] border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Crossfading Reel Montage */}
        {REEL_FRAMES.map((frame, idx) => (
          <div
            key={frame.title}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              idx === frameIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <img
              src={frame.image}
              alt={frame.title}
              className="w-full h-full object-cover"
              style={{
                transform: idx === frameIndex ? "scale(1.06)" : "scale(1)",
                transition: "transform 3400ms ease-out",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/45" />
          </div>
        ))}

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between px-5 sm:px-8 pt-5 sm:pt-7 text-white">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/80">
            <span className="w-2 h-2 rounded-full bg-[#2A44F5] animate-pulse" />
            <span>Showreel Preview · {active.label}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close showreel"
            className="w-10 h-10 rounded-full bg-white/12 hover:bg-white text-white hover:text-[#0E0F14] flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Caption & Controls */}
        <div className="absolute bottom-0 left-0 right-0 z-10 px-5 sm:px-8 pb-5 sm:pb-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#42D4E8] mb-1.5">
                {active.tags}
              </div>
              <h3
                className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-white"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                {active.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-white text-[#0E0F14] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 hover:bg-[#42D4E8] transition-colors cursor-pointer"
            >
              {playing ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play</span>
                </>
              )}
            </button>
          </div>

          {/* Progress Bars */}
          <div className="grid grid-cols-5 gap-2">
            {REEL_FRAMES.map((frame, idx) => (
              <button
                key={frame.label}
                type="button"
                aria-label={`Jump to ${frame.title}`}
                onClick={() => setFrameIndex(idx)}
                className="h-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
              >
                <span
                  className={`block h-full bg-white transition-all ${
                    idx < frameIndex
                      ? "w-full duration-300"
                      : idx === frameIndex
                        ? "w-full duration-[3200ms] ease-linear"
                        : "w-0 duration-150"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
