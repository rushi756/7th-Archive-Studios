"use client";

import { useEffect, useState } from "react";
import { getCanopyTextures } from "@/src/lib/foliageCanopy";

interface LeafShadowLayerProps {
  surface: "mat" | "cover" | "back-cover" | "page-left" | "page-right";
}

let canopyCssVarsInjected = false;
let canopyScheduleStarted = false;
const readyListeners = new Set<() => void>();

function ensureCanopyCssVars(): boolean {
  if (typeof document === "undefined") return false;
  if (canopyCssVarsInjected) return true;

  const textures = getCanopyTextures();
  if (!textures.farShadowUrl) return false;

  const root = document.documentElement.style;
  root.setProperty("--canopy-far-shadow", `url("${textures.farShadowUrl}")`);
  root.setProperty("--canopy-mid-shadow", `url("${textures.midShadowUrl}")`);
  root.setProperty("--canopy-fg", `url("${textures.foregroundCanopyUrl}")`);
  root.setProperty("--canopy-book-shadow", `url("${textures.bookShadowUrl}")`);
  canopyCssVarsInjected = true;
  return true;
}

function scheduleCanopyBake() {
  if (canopyCssVarsInjected || canopyScheduleStarted || typeof window === "undefined") {
    return;
  }
  canopyScheduleStarted = true;

  const runBake = () => {
    if (ensureCanopyCssVars()) {
      readyListeners.forEach((listener) => listener());
      readyListeners.clear();
    } else {
      canopyScheduleStarted = false;
    }
  };

  window.requestAnimationFrame(() => {
    if ("requestIdleCallback" in window && typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(runBake, { timeout: 350 });
    } else {
      window.setTimeout(runBake, 90);
    }
  });
}

/**
 * Cohesive single-sunlight (upper-right -> bottom-left) botanical canopy shadows & foliage:
 * - Pre-baked canvas textures registered once as CSS custom properties on :root after first paint
 *   so initial load is immediate and StPageFlip pages share var(--canopy-book-shadow).
 * - `surface="mat"` renders sunlight beam, far diffused penumbra, midground sharp connected
 *   branch+leaf shadows, AND physical upper-right foreground foliage entering from the corner.
 * - `surface="cover"` / `"page-left"` / `"page-right"` align to the same world-space sun projection.
 */
export function LeafShadowLayer({ surface }: LeafShadowLayerProps) {
  const [ready, setReady] = useState<boolean>(() => canopyCssVarsInjected);

  useEffect(() => {
    if (canopyCssVarsInjected) {
      setReady(true);
      return;
    }
    const onReady = () => setReady(true);
    readyListeners.add(onReady);
    scheduleCanopyBake();
    return () => {
      readyListeners.delete(onReady);
    };
  }, []);

  if (!ready) {
    return null;
  }

  if (surface === "mat") {
    return (
      <>
        {/* Warm Upper-Right Afternoon Sunlight Gradient & Leaf Gap Shafts */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(ellipse 64% 58% at 86% 10%, rgba(235, 244, 198, 0.24) 0%, rgba(164, 212, 148, 0.08) 46%, rgba(8, 28, 16, 0.34) 100%)",
          }}
        />

        {/* Projected Far + Midground Branch & Leaf Shadows on Green Cutting Mat */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-15 overflow-hidden"
        >
          <div
            className="absolute -inset-[6%] animate-leaf-primary will-change-transform opacity-[0.42]"
            style={{
              backgroundImage: "var(--canopy-far-shadow)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div
            className="absolute -inset-[5%] animate-leaf-secondary will-change-transform opacity-[0.38]"
            style={{
              backgroundImage: "var(--canopy-mid-shadow)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        </div>

        {/* Physical Overhanging Foreground Tree Branches & Leaves Entering Upper-Right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          <div
            className="absolute -top-[2%] -right-[2%] w-full h-full animate-leaf-primary will-change-transform opacity-[0.42] md:opacity-[0.78]"
            style={{
              backgroundImage: "var(--canopy-fg)",
              backgroundSize: "contain",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "top right",
            }}
          />
        </div>
      </>
    );
  }

  if (surface === "cover" || surface === "back-cover") {
    const bgPos = surface === "cover" ? "58% 48%" : "36% 48%";
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden mix-blend-multiply opacity-[0.42]"
        style={{
          backgroundImage: "var(--canopy-book-shadow)",
          backgroundSize: "230% 152%",
          backgroundPosition: bgPos,
        }}
      />
    );
  }

  const bgPos = surface === "page-left" ? "33% 50%" : "67% 50%";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-25 overflow-hidden opacity-[0.23]"
      style={{
        backgroundImage: "var(--canopy-book-shadow)",
        backgroundSize: "256% 150%",
        backgroundPosition: bgPos,
      }}
    />
  );
}
