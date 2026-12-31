"use client";

import { PORTFOLIO_CONFIG } from "@/src/data/portfolioData";
import { LeafShadowLayer } from "@/src/components/portfolio/LeafShadowLayer";

interface BookCoverProps {
  side: "front" | "back";
  onClickCover?: () => void;
}

// 16x16 Dot-Matrix S-Ribbon Passport Emblem matching the reference video (00:00)
const EMBLEM_MATRIX = [
  "0000111111111110",
  "0001111111111111",
  "0011111111111110",
  "0111111111111000",
  "1111111111000000",
  "1111111000000000",
  "1111111110000000",
  "0111111111110000",
  "0000111111111110",
  "0000000111111111",
  "0000000001111111",
  "0000001111111111",
  "0001111111111110",
  "0111111111111100",
  "1111111111111000",
  "0111111111100000",
];

export function BookCover({ side, onClickCover }: BookCoverProps) {
  const { year, owner } = PORTFOLIO_CONFIG;

  const isFront = side === "front";

  return (
    <div
      onClick={onClickCover}
      role={onClickCover ? "button" : undefined}
      tabIndex={onClickCover ? 0 : undefined}
      onKeyDown={
        onClickCover
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClickCover();
              }
            }
          : undefined
      }
      aria-label={onClickCover ? "Open 7TH ARCHIVE STUDIOS portfolio book" : undefined}
      className={`relative w-full h-full select-none overflow-hidden ${
        isFront ? "rounded-r-[14px] rounded-l-[4px]" : "rounded-l-[14px] rounded-r-[4px]"
      } ${onClickCover ? "cursor-pointer" : ""}`}
      style={{
        background: isFront
          ? "linear-gradient(135deg, #CF7A47 0%, #B96535 38%, #A25226 78%, #7F3B18 100%)"
          : "linear-gradient(225deg, #C7723F 0%, #B96535 38%, #A25226 78%, #7A3816 100%)",
        boxShadow: isFront
          ? "inset 3px 0 10px rgba(45, 18, 5, 0.5), inset -2px 0 6px rgba(255, 226, 198, 0.25), inset 0 2px 5px rgba(255, 226, 198, 0.22), inset 0 -3px 8px rgba(45, 18, 5, 0.45)"
          : "inset -3px 0 10px rgba(45, 18, 5, 0.5), inset 2px 0 6px rgba(255, 226, 198, 0.2), inset 0 2px 5px rgba(255, 226, 198, 0.18), inset 0 -3px 8px rgba(45, 18, 5, 0.45)",
      }}
    >
      {/* Lightweight Pebble Leather Grain Overlay (radial micro-pebble dot matrix, zero SVG filter stall) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(36, 14, 4, 0.42) 0.85px, transparent 0.85px), radial-gradient(rgba(255, 226, 198, 0.34) 0.75px, transparent 0.75px)",
          backgroundSize: "7px 7px",
          backgroundPosition: "0 0, 3.5px 3.5px",
        }}
      />

      {/* Coherent Upper-Right Sunlight Key Catchlight & Bottom-Left Falloff */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 84% 16%, rgba(255,228,196,0.22) 0%, rgba(0,0,0,0) 54%), radial-gradient(circle at 18% 86%, rgba(36,14,4,0.34) 0%, rgba(0,0,0,0) 58%)",
        }}
      />

      {/* Spine Hinge Crease & Binding Groove */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-6 ${isFront ? "left-0" : "right-0"}`}
        style={{
          background: isFront
            ? "linear-gradient(90deg, rgba(46,18,6,0.58) 0%, rgba(46,18,6,0.15) 55%, rgba(255,224,194,0.16) 72%, rgba(46,18,6,0.28) 82%, rgba(255,224,194,0.08) 92%, transparent 100%)"
            : "linear-gradient(270deg, rgba(46,18,6,0.58) 0%, rgba(46,18,6,0.15) 55%, rgba(255,224,194,0.16) 72%, rgba(46,18,6,0.28) 82%, rgba(255,224,194,0.08) 92%, transparent 100%)",
        }}
      />

      {/* Debossed Perimeter Stitch Line */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3.5 ${
          isFront ? "left-7 rounded-r-[10px] rounded-l-[2px]" : "right-7 rounded-l-[10px] rounded-r-[2px]"
        } border border-[#3E1A08]/35`}
        style={{
          boxShadow: "inset 0 0 0 1px rgba(255, 224, 194, 0.12)",
        }}
      />

      {/* Cover Embossed Content */}
      <div
        className={`relative z-10 h-full flex flex-col justify-between px-8 py-7 sm:px-9 sm:py-8 ${
          isFront ? "pl-10 sm:pl-11" : "pr-10 sm:pr-11"
        } text-[#FAF3E6]`}
      >
        {/* Top Row: EDITION | OUR PORTFOLIO | Year */}
        <div className="flex items-start justify-between gap-2 text-[9px] sm:text-[10px] tracking-[0.2em] font-mono uppercase">
          <span className="text-[#FAF3E6]/72">VOL. 01</span>
          {isFront ? (
            <span
              className="text-center font-sans font-bold tracking-[0.16em] text-[13px] sm:text-[17px] leading-tight"
              style={{
                textShadow:
                  "0 1px 1px rgba(255,235,215,0.34), 0 -1px 1px rgba(45,18,5,0.7)",
              }}
            >
              OUR PORTFOLIO
            </span>
          ) : (
            <span className="text-[#FAF3E6]/70">EDITION 01</span>
          )}
          <span className="text-[#FAF3E6]/72 tabular-nums">{year}</span>
        </div>

        {/* Center Dot-Matrix Passport Emblem */}
        <div className="my-auto flex flex-col items-center justify-center py-4">
          <div
            className="grid gap-[3px] sm:gap-[4px]"
            style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}
            aria-hidden="true"
          >
            {EMBLEM_MATRIX.flatMap((row, rIdx) =>
              row.split("").map((cell, cIdx) => {
                const active = cell === "1";
                return (
                  <span
                    key={`${rIdx}-${cIdx}`}
                    className={`block w-[5px] h-[5px] sm:w-[6.5px] sm:h-[6.5px] rounded-full transition-opacity ${
                      active ? "opacity-95" : "opacity-0"
                    }`}
                    style={
                      active
                        ? {
                            background:
                              "linear-gradient(145deg, #FFF7EC 0%, #DFC3A6 65%, #9B6744 100%)",
                            boxShadow:
                              "0 1px 1px rgba(45,18,5,0.65), inset 0 0.5px 0.5px rgba(255,255,255,0.7)",
                          }
                        : undefined
                    }
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Bottom Embossed Identity */}
        <div className="text-center space-y-1">
          <div
            className="text-[10px] sm:text-[11px] font-mono tracking-[0.26em] uppercase text-[#FAF3E6]/88 font-semibold"
            style={{
              textShadow:
                "0 1px 0 rgba(255,235,215,0.22), 0 -1px 1px rgba(45,18,5,0.65)",
            }}
          >
            {owner.nameUpper}
          </div>
          <div className="text-[8px] sm:text-[9px] tracking-[0.22em] uppercase text-[#FAF3E6]/65 font-mono">
            {isFront ? "CREATIVE PORTFOLIO · CLICK OR SCROLL TO OPEN" : "OUR PORTFOLIO · ARCHIVE"}
          </div>
        </div>
      </div>

      {/* Natural Tree Leaf Shadows Projected Directly Across Orange Leather */}
      <LeafShadowLayer surface={isFront ? "cover" : "back-cover"} />
    </div>
  );
}
