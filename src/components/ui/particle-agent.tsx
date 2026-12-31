"use client";

import { useEffect, useRef, useState } from "react";
import { BUST_LIFT, EYE, buildBust, buildEyes } from "@/src/lib/particleMath";
import type { PointerTracker } from "@/src/hooks/useParticleInteraction";

export type FigureState =
  | "idle"
  | "listening"
  | "thinking"
  | "streaming"
  | "reading";

interface ParticleAgentProps {
  state?: FigureState;
  className?: string;
  pointerRef?: { readonly current: PointerTracker };
  reducedMotion?: boolean;
  /** Subtle ambient dispersion wave trigger counter */
  pulseSignal?: number;
  /** Scroll fade/scale progress 0..1 when transitioning to book */
  scrollFade?: number;
}

const VERT = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute vec3 aSeed;
attribute float aKind;

uniform vec2 uCenter;
uniform vec2 uScale;
uniform float uSize;
uniform float uTime;
uniform vec2 uBody;
uniform vec2 uHead;
uniform float uRoll;
uniform vec3 uPointer;
uniform vec2 uRipple;
uniform float uThink;
uniform float uShed;
uniform float uEyes;
uniform float uDpr;
uniform float uDensity;

varying float vAlpha;
varying vec3 vColor;

const float CAMERA = 5.0;
const float CHIN = ${BUST_LIFT.toFixed(3)};
const vec2 EYE = vec2(${EYE.x.toFixed(3)}, ${EYE.y.toFixed(3)});
const vec2 EYE_HALF = vec2(${EYE.halfWidth.toFixed(3)}, ${EYE.halfHeight.toFixed(3)});

float hash(float n) {
  return fract(sin(n * 12.9898) * 43758.5453);
}

vec3 turn(vec3 v, vec2 by) {
  float cy = cos(by.x);
  float sy = sin(by.x);
  float cp = cos(by.y);
  float sp = sin(by.y);
  vec3 a = vec3(cy * v.x + sy * v.z, v.y, -sy * v.x + cy * v.z);
  return vec3(a.x, cp * a.y - sp * a.z, sp * a.y + cp * a.z);
}

void main() {
  vec3 n0 = normalize(aNor + 0.0001);
  float surface = 1.0 - step(0.5, aKind);
  float isEye = step(0.5, aKind);

  float hy = aPos.y - CHIN;
  float head = smoothstep(0.08, 0.26, hy);
  float front = smoothstep(-0.1, 0.65, n0.z);
  float around = atan(aPos.x, aPos.z);

  // Subtle travelling fluid wave across the particle bust
  float fluidA = sin(hy * 5.2 - uTime * 1.45 + around * 1.6);
  float fluidB = cos(aPos.x * 4.5 + uTime * 0.95 - hy * 2.5);
  float fluidWave = fluidA * fluidB;
  float lift = fluidWave * 0.013 * surface;

  // Fluid ripple radiating from interaction / occasional dispersion pulse
  float reach = distance(aPos, vec3(0.0, CHIN + 0.45, 0.35));
  float ring = exp(-pow((reach - uRipple.x * 1.65) * 6.5, 2.0)) * exp(-uRipple.x * 1.55) * uRipple.y;
  lift += ring * 0.065;

  // Subtle thinking band shimmer
  float band = floor(hy * 10.0);
  float speed = (hash(band) - 0.5) * 4.0;
  float streak = pow(0.5 + 0.5 * sin(around * 2.0 + uTime * speed + hash(band + 7.0) * 6.283), 4.0);
  lift += uThink * head * streak * 0.028 * (0.5 + aSeed.z);

  // Occasional outer-edge micro-dispersion and reassembly (preserves silhouette)
  float cycle = fract(uTime * 0.085 + aSeed.y * 0.15);
  float burstWindow = smoothstep(0.72, 0.86, cycle) * (1.0 - smoothstep(0.86, 1.0, cycle));
  float edgeMask = step(0.78, aSeed.x) * surface;
  vec3 shedOffset = vec3(
    sign(aPos.x + 0.001) * (0.08 + 0.12 * aSeed.z),
    0.06 + 0.08 * aSeed.y,
    (aSeed.x - 0.85) * 0.25
  ) * burstWindow * edgeMask;

  // Streaming state
  float leaving = uShed * step(aSeed.x, 0.24) * head * surface * smoothstep(0.12, 0.32, abs(aPos.x));
  float trip = fract(uTime * 0.24 + aSeed.y);
  vec3 streamOffset = leaving * 0.65 * vec3(
    sign(aPos.x) * trip * (0.5 + aSeed.z),
    trip * trip * 0.28 + (aSeed.z - 0.5) * trip * 0.22,
    (aSeed.x - 0.12) * trip
  );

  // Subtle organic micro-drift
  vec3 drift = vec3(
    sin(uTime * (0.55 + aSeed.x) + aSeed.y * 6.283),
    cos(uTime * (0.45 + aSeed.y) + aSeed.z * 6.283),
    sin(uTime * (0.5 + aSeed.z) + aSeed.x * 6.283)
  );

  vec3 p = aPos + (drift * 0.008 + n0 * lift) * surface + shedOffset + streamOffset;

  // Pose: head tilts and turns around the neck pivot
  float bend = smoothstep(-0.08, 0.32, hy);
  vec3 pivot = vec3(0.0, CHIN + 0.02, 0.0);
  p = turn(p - pivot, uHead * bend);
  vec3 n = turn(n0, uHead * bend);
  float cr = cos(uRoll * bend);
  float sr = sin(uRoll * bend);
  p = vec3(cr * p.x - sr * p.y, sr * p.x + cr * p.y, p.z) + pivot;
  n = vec3(cr * n.x - sr * n.y, sr * n.x + cr * n.y, n.z);
  p = turn(p, uBody);
  n = turn(n, uBody);

  float persp = CAMERA / (CAMERA - p.z);
  vec2 screen = p.xy * persp;

  // Pointer fluid curl-displacement: particles part & swirl around cursor
  vec2 away = screen - uPointer.xy;
  float distSq = dot(away, away);
  float near = exp(-distSq * 10.5) * uPointer.z;
  vec2 dir = normalize(away + 0.0001);
  vec2 swirl = vec2(-dir.y, dir.x);
  screen += (dir * 0.11 + swirl * 0.05 * sin(uTime * 3.0 + aSeed.x * 6.283)) * near * (0.55 + 0.7 * aSeed.z);

  gl_Position = vec4(uCenter + screen * uScale, 0.0, 1.0);

  // Smooth sculptural shading on warm beige
  vec3 toCamera = normalize(vec3(-p.xy, CAMERA - p.z));
  float facing = dot(n, toCamera);
  float rim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 2.1);
  float key = max(dot(n, normalize(vec3(-0.5, 0.8, 0.55))), 0.0);
  float bounce = max(dot(n, normalize(vec3(0.0, -0.85, 0.5))), 0.0);

  // Clean charcoal silhouette with darker rim contour and airy interior
  float densityAlpha = 0.24 + 0.34 * key * key + 0.88 * rim + 0.32 * pow(bounce, 2.0);
  densityAlpha += ring * 0.35 + near * 0.25 + fluidWave * 0.05;
  densityAlpha *= mix(0.18, 1.0, smoothstep(-0.22, 0.16, facing));

  // Soft natural torso hem fade
  float hem = smoothstep(-1.0, -0.3, aPos.y);
  densityAlpha *= hem;
  densityAlpha *= (1.0 - burstWindow * edgeMask * 0.65);
  densityAlpha *= (1.0 - leaving * trip * 0.85);
  densityAlpha *= (0.9 + 0.1 * sin(uTime * 1.4 + aSeed.x * 38.0));
  densityAlpha *= uDensity;

  // Keep eyes subtle/faceless in idle unless reading
  densityAlpha = mix(densityAlpha, uEyes * 0.62 * front, isEye);

  vec3 darkInk = vec3(0.055, 0.058, 0.08);
  vec3 coolSlate = vec3(0.18, 0.21, 0.32);
  vec3 royalBlue = vec3(0.165, 0.267, 0.96);
  vec3 baseCol = mix(darkInk, coolSlate, clamp(key * 0.6 + bounce * 0.3 - rim * 0.55, 0.0, 1.0));
  vColor = mix(baseCol, royalBlue, clamp(ring * 0.65 + near * 0.38, 0.0, 0.6));

  float ptSize = uSize * (0.78 + 0.45 * aSeed.y + 0.45 * rim + 0.28 * near) * persp;
  gl_PointSize = max(1.15, ptSize);
  vAlpha = clamp(densityAlpha * 0.92, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
varying float vAlpha;
varying vec3 vColor;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.14, d) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function detectSoftwareGl(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const renderer = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

const POSE_MAP: Record<FigureState, { yaw: number; pitch: number; roll: number; follow: number }> = {
  idle: { yaw: 0, pitch: 0, roll: 0, follow: 1 },
  listening: { yaw: 0, pitch: 0.14, roll: 0, follow: 0.65 },
  thinking: { yaw: 0.26, pitch: -0.12, roll: 0.04, follow: 0.35 },
  streaming: { yaw: 0.18, pitch: -0.04, roll: 0, follow: 0.45 },
  reading: { yaw: 0, pitch: 0.08, roll: 0, follow: 0.5 },
};

export function ParticleAgent({
  state = "idle",
  className = "",
  pointerRef,
  reducedMotion = false,
  pulseSignal = 0,
  scrollFade = 0,
}: ParticleAgentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [ready, setReady] = useState(false);

  const stateRef = useRef<FigureState>(state);
  const pulseTriggerRef = useRef<(() => void) | null>(null);
  const externalPointerRef = useRef(pointerRef);
  const scrollFadeRef = useRef(scrollFade);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    externalPointerRef.current = pointerRef;
  }, [pointerRef]);

  useEffect(() => {
    scrollFadeRef.current = scrollFade;
  }, [scrollFade]);

  useEffect(() => {
    if (pulseSignal > 0) {
      pulseTriggerRef.current?.();
    }
  }, [pulseSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isSoftwareGl = detectSoftwareGl();
    const gl2 = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    const gl: WebGLRenderingContext | WebGL2RenderingContext | null =
      gl2 ||
      canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });

    if (!gl) {
      setFallbackActive(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vert || !frag || !program) {
      setFallbackActive(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallbackActive(true);
      return;
    }
    gl.useProgram(program);

    const isMobile = window.innerWidth < 640;
    const surfaceCount = isSoftwareGl ? 18000 : isMobile ? 26000 : 52000;
    const eyeCount = isSoftwareGl ? 600 : 1200;
    const count = surfaceCount + eyeCount;

    const bust = buildBust(surfaceCount);
    const eyes = buildEyes(eyeCount);

    const targetPos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    targetPos.set(bust.pos);
    targetPos.set(eyes.pos, surfaceCount * 3);
    nor.set(bust.nor);
    nor.set(eyes.nor, surfaceCount * 3);

    const kind = new Float32Array(count);
    kind.fill(1, surfaceCount, count);

    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const stiff = new Float32Array(count);
    const seed = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      stiff[i] = 14 + Math.random() * 26;
      for (let k = 0; k < 3; k++) {
        seed[i * 3 + k] = Math.random();
      }
    }

    if (reducedMotion || isSoftwareGl) {
      pos.set(targetPos);
    } else {
      for (let i = 0; i < count * 3; i++) {
        pos[i] = (Math.random() - 0.5) * 5.2;
      }
    }

    const bindAttr = (name: string, data: Float32Array, usage: number, size = 3) => {
      const buffer = gl.createBuffer();
      const loc = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buffer;
    };

    const posBuffer = bindAttr("aPos", pos, gl.DYNAMIC_DRAW);
    const norBuffer = bindAttr("aNor", nor, gl.STATIC_DRAW);
    const seedBuffer = bindAttr("aSeed", seed, gl.STATIC_DRAW);
    const kindBuffer = bindAttr("aKind", kind, gl.STATIC_DRAW, 1);

    const uCenter = gl.getUniformLocation(program, "uCenter");
    const uScale = gl.getUniformLocation(program, "uScale");
    const uSize = gl.getUniformLocation(program, "uSize");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uBody = gl.getUniformLocation(program, "uBody");
    const uHead = gl.getUniformLocation(program, "uHead");
    const uRoll = gl.getUniformLocation(program, "uRoll");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uRipple = gl.getUniformLocation(program, "uRipple");
    const uThink = gl.getUniformLocation(program, "uThink");
    const uShed = gl.getUniformLocation(program, "uShed");
    const uEyes = gl.getUniformLocation(program, "uEyes");
    const uDpr = gl.getUniformLocation(program, "uDpr");
    const uDensity = gl.getUniformLocation(program, "uDensity");

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let width = 1;
    let height = 1;
    let cx = 0;
    let cy = 0;
    let unit = 120;
    let dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      cx = width * 0.5;
      cy = height * 0.53;
      unit = Math.min(width * 0.43, height * 0.49);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let time = 0;
    let headYaw = 0;
    let headPitch = 0;
    let headRoll = 0;
    let follow = 1;
    let lookX = 0;
    let lookY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let presence = 0;
    let rippleAge = 100;
    let rippleStrength = 0;
    let thinkWeight = 0;
    let shedWeight = 0;
    let eyesWeight = 0;
    let lastSpeed = 0;
    let nextAmbientRipple = 4.5;

    let pulseActiveUntil = 0;

    pulseTriggerRef.current = () => {
      rippleAge = 0;
      rippleStrength = 1.0;
      pulseActiveUntil = time + 2.2;
      for (let i = 0; i < count; i++) {
        const kick = (0.35 + Math.random() * 0.7) * 0.85;
        vel[i * 3] += nor[i * 3] * kick;
        vel[i * 3 + 1] += nor[i * 3 + 1] * kick;
        vel[i * 3 + 2] += nor[i * 3 + 2] * kick;
      }
    };

    const drawFrame = (uploadPositions = true) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uCenter, (cx / width) * 2 - 1, 1 - (cy / height) * 2);
      gl.uniform2f(uScale, (unit * 2) / width, (unit * 2) / height);
      const baseGrain = isSoftwareGl ? 0.012 : 0.0082;
      gl.uniform1f(uSize, Math.max(1.25, unit * baseGrain) * dpr);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uDensity, clamp((unit / 120) ** 0.65, 0.8, 1.0));
      gl.uniform1f(uTime, time);

      const yaw = headYaw + lookX * 0.32 * follow;
      const pitch = headPitch + lookY * 0.2 * follow;
      gl.uniform2f(uBody, yaw * 0.24, pitch * 0.22);
      gl.uniform2f(uHead, yaw, pitch);
      gl.uniform1f(uRoll, headRoll);
      gl.uniform3f(uPointer, pointerX, pointerY, presence);
      gl.uniform2f(uRipple, rippleAge, rippleStrength);
      gl.uniform1f(uThink, thinkWeight);
      gl.uniform1f(uShed, shedWeight);
      gl.uniform1f(uEyes, eyesWeight);

      if (uploadPositions) {
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      }
      gl.drawArrays(gl.POINTS, 0, count);
    };

    if (reducedMotion) {
      drawFrame();
      setReady(true);
      return () => {
        ro.disconnect();
        gl.deleteBuffer(posBuffer);
        gl.deleteBuffer(norBuffer);
        gl.deleteBuffer(seedBuffer);
        gl.deleteBuffer(kindBuffer);
        gl.deleteProgram(program);
      };
    }

    let rafId = 0;
    let lastTs = performance.now();
    let timerId: number | null = null;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      if ("fenceSync" in gl && typeof gl.fenceSync === "function") {
        const wgl2 = gl as WebGL2RenderingContext;
        const sync = wgl2.fenceSync(wgl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        wgl2.flush();
        const poll = () => {
          if (disposed) {
            if (sync) wgl2.deleteSync(sync);
            return;
          }
          const status = sync ? wgl2.getSyncParameter(sync, wgl2.SYNC_STATUS) : wgl2.SIGNALED;
          if (status === wgl2.UNSIGNALED) {
            timerId = window.setTimeout(poll, 5);
          } else {
            if (sync) wgl2.deleteSync(sync);
            timerId = window.setTimeout(cb, 85);
          }
        };
        timerId = window.setTimeout(poll, 5);
      } else {
        timerId = window.setTimeout(cb, 110);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;

      // Pause WebGL particle updates when tab is hidden or hero is scrolled off-screen
      if (document.hidden || scrollFadeRef.current >= 0.95) {
        lastTs = now;
        timerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 200);
        return;
      }

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      time += dt;

      const needsSpringUpdate = !isSoftwareGl || time <= pulseActiveUntil;
      if (needsSpringUpdate) {
        // Springs settle smoothly toward target bust form
        const damp = Math.exp(-dt * 7.2);
        for (let i = 0; i < count; i++) {
          const k = stiff[i] * dt;
          const b = i * 3;
          for (let j = 0; j < 3; j++) {
            const idx = b + j;
            const v = (vel[idx] + (targetPos[idx] - pos[idx]) * k) * damp;
            vel[idx] = v;
            pos[idx] += v * dt;
          }
        }
      }

      const activeState = stateRef.current;
      const ease = Math.min(1, dt * 3.0);
      const targetPose = POSE_MAP[activeState];
      headYaw += (targetPose.yaw - headYaw) * ease;
      headPitch += (targetPose.pitch - headPitch) * ease;
      headRoll += (targetPose.roll - headRoll) * ease;
      follow += (targetPose.follow - follow) * ease;

      thinkWeight += ((activeState === "thinking" ? 1 : 0) - thinkWeight) * ease;
      shedWeight += ((activeState === "streaming" ? 1 : 0) - shedWeight) * ease;
      eyesWeight += ((activeState === "reading" ? 1 : 0) - eyesWeight) * ease;

      const ptr = externalPointerRef.current?.current;
      if (ptr) {
        const rect = canvas.getBoundingClientRect();
        const ux = (ptr.x - rect.left - cx) / unit;
        const uy = -(ptr.y - rect.top - cy) / unit;
        const inZone = ptr.on && ux > -2.5 && ux < 2.5 && uy > -2.2 && uy < 2.2;
        presence += ((inZone ? 1 : 0) - presence) * Math.min(1, dt * 5);
        if (inZone) {
          const quick = Math.min(1, dt * 12);
          pointerX += (ux - pointerX) * quick;
          pointerY += (uy - pointerY) * quick;
          if (ptr.speed > 0.7 && lastSpeed <= 0.7 && rippleAge > 0.45) {
            rippleAge = 0;
            rippleStrength = 0.75;
          }
          lastSpeed = ptr.speed;
        }
        const lazy = Math.min(1, dt * 3.2);
        lookX += ((inZone ? clamp(ux / 3.0, -1, 1) : 0) - lookX) * lazy;
        lookY += ((inZone ? clamp(-uy / 2.8, -1, 1) : 0) - lookY) * lazy;
      }

      rippleAge += dt;
      if (time > nextAmbientRipple) {
        rippleAge = 0;
        rippleStrength = 0.55;
        nextAmbientRipple = time + 6.5;
      }

      drawFrame(needsSpringUpdate);

      if (isSoftwareGl) {
        afterDraw(() => {
          if (!disposed) rafId = requestAnimationFrame(tick);
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    drawFrame(true);
    setReady(true);
    if (isSoftwareGl) {
      afterDraw(() => {
        if (!disposed) rafId = requestAnimationFrame(tick);
      });
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
      ro.disconnect();
      gl.deleteBuffer(posBuffer);
      gl.deleteBuffer(norBuffer);
      gl.deleteBuffer(seedBuffer);
      gl.deleteBuffer(kindBuffer);
      gl.deleteProgram(program);
    };
  }, [reducedMotion]);

  if (fallbackActive) {
    return (
      <div
        className={`relative flex items-center justify-center ${className}`}
        data-testid="particle-human-fallback"
      >
        <svg viewBox="0 0 260 320" className="w-64 h-80 text-[#0E0F14]" aria-label="Particle human silhouette">
          <defs>
            <pattern id="dotBust" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="1.6" cy="1.6" r="1.1" fill="currentColor" opacity="0.85" />
            </pattern>
            <linearGradient id="bustFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="78%" stopColor="white" stopOpacity="0.85" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="bustMask">
              <rect width="260" height="320" fill="url(#bustFade)" />
            </mask>
          </defs>
          <g mask="url(#bustMask)">
            <path
              d="M130 28 C162 28 182 54 180 92 C178 118 166 142 152 152 L152 174 C188 186 226 206 238 258 L244 310 L16 310 L22 258 C34 206 72 186 108 174 L108 152 C94 142 82 118 80 92 C78 54 98 28 130 28 Z"
              fill="url(#dotBust)"
            />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative select-none ${className}`}
      style={{
        opacity: clamp(1 - scrollFade * 1.15, 0, 1),
        transform: `scale(${1 - scrollFade * 0.08})`,
      }}
    >
      <canvas
        ref={canvasRef}
        data-testid="particle-human-canvas"
        data-particle-ready={ready ? "true" : "false"}
        aria-label="Interactive 3D black particle human sculpture"
        className="w-full h-full block cursor-crosshair"
        onClick={() => pulseTriggerRef.current?.()}
      />
    </div>
  );
}
