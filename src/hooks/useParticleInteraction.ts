import { useEffect, useRef, useState } from "react";

export interface PointerTracker {
  x: number;
  y: number;
  on: boolean;
  speed: number;
}

export function useParticleInteraction(active = true) {
  const pointerRef = useRef<PointerTracker>({ x: 0, y: 0, on: false, speed: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!active) {
      pointerRef.current.on = false;
      return;
    }

    let lastX = 0;
    let lastY = 0;
    let hasLast = false;

    const handleMove = (clientX: number, clientY: number) => {
      const dx = hasLast ? clientX - lastX : 0;
      const dy = hasLast ? clientY - lastY : 0;
      lastX = clientX;
      lastY = clientY;
      hasLast = true;
      pointerRef.current = {
        x: clientX,
        y: clientY,
        on: true,
        speed: Math.min(1.5, Math.hypot(dx, dy) / 24),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      handleMove(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) handleMove(t.clientX, t.clientY);
    };

    const onLeave = () => {
      pointerRef.current.on = false;
      pointerRef.current.speed = 0;
      hasLast = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [active]);

  return { pointerRef, reducedMotion };
}
