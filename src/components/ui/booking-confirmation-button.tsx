"use client";

/*
 * MIT License — Adapted from Depot Animated Order Button UI Reference
 * Semantically refactored into BookingConfirmationButton for creative service
 * and Google Meet enquiry requests.
 */

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

export type BookingButtonMode = "service" | "meeting";

export type BookingButtonPhase =
  | "idle"
  | "road"
  | "entering"
  | "loading"
  | "departing"
  | "complete";

interface BookingButtonCopy {
  idleLabel: string;
  activeLabel: string;
  completedLabel: string;
  supportingComplete: string;
}

interface BookingConfirmationButtonProps {
  mode: BookingButtonMode;
  /** Runs optional pre-check before starting animation. Must return true to launch sequence. */
  onBeforeStart: () => boolean;
  /** Called only after the full van + booking card + checkmark animation completes. */
  onComplete: () => void;
  onReset?: () => void;
  disabled?: boolean;
  className?: string;
  copyOverride?: BookingButtonCopy;
}

const MODE_COPY: Record<BookingButtonMode, BookingButtonCopy> = {
  service: {
    idleLabel: "BOOK NOW",
    activeLabel: "PLACING YOUR BOOKING...",
    completedLabel: "BOOKING REQUEST PLACED",
    supportingComplete: "Your creative project request is ready.",
  },
  meeting: {
    idleLabel: "BOOK A CALL",
    activeLabel: "PREPARING YOUR CALL REQUEST...",
    completedLabel: "CALL REQUEST PREPARED",
    supportingComplete: "Your preferred call details have been prepared.",
  },
};

export function BookingConfirmationButton({
  mode,
  onBeforeStart,
  onComplete,
  onReset,
  disabled = false,
  className = "",
  copyOverride,
}: BookingConfirmationButtonProps) {
  const [phase, setPhase] = useState<BookingButtonPhase>("idle");
  const timersRef = useRef<number[]>([]);
  const copy = copyOverride ?? MODE_COPY[mode];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    clearTimers();
    setPhase("idle");
  }, [mode]);

  const handleTrigger = () => {
    if (disabled || phase !== "idle") return;
    const isValid = onBeforeStart();
    if (!isValid) return;

    clearTimers();
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setPhase("complete");
      onComplete();
      return;
    }

    // Preserve exact multi-stage Depot choreographed sequence:
    // 1. Road transforms button canvas -> 2. Van rolls in & brakes ->
    // 3. Creative booking card/parcel loads -> 4. Van departs -> 5. Animated checkmark settles
    setPhase("road");
    timersRef.current.push(window.setTimeout(() => setPhase("entering"), 260));
    timersRef.current.push(window.setTimeout(() => setPhase("loading"), 1050));
    timersRef.current.push(window.setTimeout(() => setPhase("departing"), 1950));
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase("complete");
        onComplete();
      }, 2850)
    );
  };

  const handleReset = () => {
    clearTimers();
    setPhase("idle");
    onReset?.();
  };

  const isAnimating =
    phase === "road" || phase === "entering" || phase === "loading" || phase === "departing";
  const isComplete = phase === "complete";

  const vanTranslateX =
    phase === "idle" || phase === "road"
      ? "-145%"
      : phase === "entering" || phase === "loading"
      ? "0%"
      : "210%";

  const parcelOpacity = phase === "loading" ? 1 : 0;
  const parcelTranslate = phase === "loading" ? "translate(2px, 0px) scale(0.85)" : "translate(-22px, -10px) scale(1)";

  return (
    <div className={`flex flex-col items-start gap-2.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-3 w-full">
        <button
          type="button"
          onClick={handleTrigger}
          disabled={disabled || isAnimating}
          data-booking-phase={phase}
          className={`relative overflow-hidden h-14 min-w-[290px] sm:min-w-[368px] px-7 rounded-full font-semibold text-xs sm:text-sm tracking-[0.12em] uppercase transition-all duration-500 select-none focus-visible:outline-2 focus-visible:outline-[#2A44F5] ${
            isComplete
              ? "bg-[#2A44F5] text-white shadow-[0_14px_34px_rgba(42,68,245,0.34)]"
              : isAnimating
              ? "bg-[#111322] text-white shadow-[0_14px_34px_rgba(14,15,20,0.28)] cursor-wait"
              : "bg-[#0E0F14] text-white hover:bg-[#2A44F5] shadow-[0_12px_28px_rgba(14,15,20,0.18)] cursor-pointer"
          }`}
        >
          {/* Animated Road Surface Transformation */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3 transition-opacity duration-300"
            style={{
              opacity: isAnimating ? 1 : 0,
              background: "linear-gradient(180deg, rgba(8,10,18,0) 0%, #05060A 38%)",
            }}
          >
            <span
              className="block w-[200%] h-[2px] mt-1.5"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0px, rgba(255,255,255,0.55) 14px, transparent 14px, transparent 28px)",
                transform:
                  phase === "departing" || phase === "entering"
                    ? "translateX(-28px)"
                    : "translateX(0px)",
                transition: "transform 750ms linear",
              }}
            />
          </span>

          {/* Idle State Text */}
          <span
            className="relative z-10 inline-flex items-center justify-center gap-2.5 transition-all duration-300"
            style={{
              opacity: phase === "idle" ? 1 : 0,
              transform: phase === "idle" ? "translateY(0)" : "translateY(-10px)",
            }}
          >
            <span>{copy.idleLabel}</span>
          </span>

          {/* Active Animation Stage: Moving Van + Booking Parcel Card + Progress Caption */}
          {isAnimating && (
            <span className="absolute inset-0 z-20 flex items-center justify-between px-5 pointer-events-none">
              <span className="text-[10px] font-mono tracking-[0.14em] text-white/85 truncate pr-2">
                {copy.activeLabel}
              </span>

              {/* Animated Studio Courier Van + Creative Booking Card */}
              <span
                className="relative w-16 h-9 shrink-0 flex items-center justify-end"
                style={{
                  transform: `translateX(${vanTranslateX})`,
                  transition:
                    phase === "entering"
                      ? "transform 720ms cubic-bezier(0.22, 1, 0.36, 1)"
                      : phase === "departing"
                      ? "transform 780ms cubic-bezier(0.55, 0, 1, 0.45)"
                      : "transform 240ms ease-out",
                }}
              >
                {/* Creative Booking Envelope / Parcel sliding into van */}
                <span
                  className="absolute -left-2 top-1 w-4 h-3 rounded-[2px] bg-[#42D4E8] border border-white/80 shadow-sm"
                  style={{
                    opacity: parcelOpacity,
                    transform: parcelTranslate,
                    transition: "all 480ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />

                <svg
                  viewBox="0 0 64 34"
                  className="w-12 h-7 overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Cargo Body in Royal Blue */}
                  <rect
                    x="4"
                    y="6"
                    width="34"
                    height="19"
                    rx="3"
                    fill="#2A44F5"
                    stroke="#FFFFFF"
                    strokeWidth="1.3"
                  />
                  {/* Cab */}
                  <path
                    d="M38 11H50L57 18V25H38V11Z"
                    fill="#FFFFFF"
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                  />
                  {/* Cab Window */}
                  <path d="M41 13.5H48.5L53 18H41V13.5Z" fill="#0E0F14" />
                  {/* Cyan Headlight Beam */}
                  <ellipse cx="59" cy="21" rx="2.5" ry="1.5" fill="#42D4E8" />
                  {/* Wheels */}
                  <circle cx="15" cy="26.5" r="4.2" fill="#0E0F14" stroke="#FFFFFF" strokeWidth="1.4" />
                  <circle cx="48" cy="26.5" r="4.2" fill="#0E0F14" stroke="#FFFFFF" strokeWidth="1.4" />
                </svg>
              </span>
            </span>
          )}

          {/* Completed State: Animated Confirmation Tick */}
          {isComplete && (
            <span className="absolute inset-0 z-20 flex items-center justify-center gap-2.5 px-5 text-white">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="#FFFFFF"
                  strokeOpacity="0.35"
                  strokeWidth="1.8"
                />
                <path
                  d="M7.5 12.5L10.5 15.5L16.5 9"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="truncate">{copy.completedLabel}</span>
            </span>
          )}
        </button>

        {isComplete && onReset && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset booking confirmation button"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#0E0F14]/15 bg-white text-xs font-medium text-[#0E0F14]/80 hover:border-[#2A44F5] hover:text-[#2A44F5] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {isComplete && (
        <p className="text-xs font-medium text-[#2A44F5]">
          {copy.supportingComplete}
        </p>
      )}
    </div>
  );
}
