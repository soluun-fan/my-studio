"use client";

import { useEffect, useState, type CSSProperties } from "react";

/** How the fabric swatch feels under the cursor. Tune it here: every number the motion uses is in this object. */
const FEEL = {
  /** Spring pull toward the cursor: higher is snappier, lower is softer and lags more. */
  stiffness: 150,
  /** Spring friction: lower lets it overshoot and wobble, higher settles it without bounce (≈24.5 is no overshoot at all). */
  damping: 18,
  /** Furthest the swatch tilts toward the cursor, in degrees. */
  maxTiltDeg: 10,
  /** Size while hovered (1 = no growth). */
  hoverScale: 1.03,
  /** Depth of the 3D view, in px: smaller is a stronger, more dramatic tilt. */
  perspectivePx: 1000,
  /** Brightest the sheen gets (0–1). */
  sheenOpacity: 0.35,
  /** How far the sheen follows the cursor: 1 puts its centre under the cursor, 0 keeps it centred. */
  sheenTravel: 1,
  /** How far the shadow slides against the tilt, in px at full tilt, and how dark it gets (0–1). */
  shadowShiftPx: 6,
  shadowOpacity: 0.35,
  /** Motion smaller than this counts as settled, and the animation loop stops. */
  restEpsilon: 0.0005,
};

type Spring = { value: number; velocity: number; target: number };
type Part = "wrapper" | "surface" | "sheen" | "shadow";
type Motion = {
  x: Spring; y: Spring; hover: Spring;
  pointer: { clientX: number; clientY: number } | null;
  loop: number; last: number;
  parts: { wrapper: HTMLElement } & Record<Exclude<Part, "wrapper">, HTMLElement | null>;
};

const spring = (): Spring => ({ value: 0, velocity: 0, target: 0 });

/** One damped-spring step; true while the spring is still moving. */
function stepSpring(each: Spring, seconds: number): boolean {
  const pull = FEEL.stiffness * (each.target - each.value) - FEEL.damping * each.velocity;
  each.velocity += pull * seconds;
  each.value += each.velocity * seconds;
  if (Math.abs(each.target - each.value) > FEEL.restEpsilon || Math.abs(each.velocity) > FEEL.restEpsilon) return true;
  each.value = each.target;
  each.velocity = 0;
  return false;
}

/** Writes the springs' values to the elements: transform and opacity only. */
function applyMotion({ x, y, hover, parts: { surface, sheen, shadow } }: Motion) {
  if (!surface || !sheen || !shadow) return;
  const scale = 1 + (FEEL.hoverScale - 1) * hover.value, lit = Math.max(0, hover.value);
  surface.style.transform = `rotateX(${-y.value * FEEL.maxTiltDeg}deg) rotateY(${x.value * FEEL.maxTiltDeg}deg) scale(${scale})`;
  sheen.style.opacity = String(lit * FEEL.sheenOpacity);
  sheen.style.transform = `translate(${x.value * 25 * FEEL.sheenTravel}%, ${y.value * 25 * FEEL.sheenTravel}%)`;
  shadow.style.opacity = String(lit * FEEL.shadowOpacity);
  shadow.style.transform = `translate(${-x.value * FEEL.shadowShiftPx}px, ${2 - y.value * FEEL.shadowShiftPx}px) scale(${scale})`;
}

/** One animation frame: aim at the pointer, step the springs, draw, and keep going only while something moves. */
function runFrame(motion: Motion, now: number) {
  const seconds = Math.min((now - motion.last) / 1000, 1 / 30), { wrapper } = motion.parts;
  motion.last = now;
  if (motion.pointer && wrapper) {
    const box = wrapper.getBoundingClientRect();
    motion.x.target = Math.max(-1, Math.min(1, ((motion.pointer.clientX - box.left) / box.width) * 2 - 1));
    motion.y.target = Math.max(-1, Math.min(1, ((motion.pointer.clientY - box.top) / box.height) * 2 - 1));
  }
  const isMoving = [motion.x, motion.y, motion.hover].map((each) => stepSpring(each, seconds)).some(Boolean);
  applyMotion(motion);
  motion.loop = isMoving ? requestAnimationFrame((next) => runFrame(motion, next)) : 0;
  if (!isMoving && motion.parts.surface) motion.parts.surface.style.willChange = "";
}

function startMotion(motion: Motion) {
  if (motion.loop) return;
  if (motion.parts.surface) motion.parts.surface.style.willChange = "transform";
  motion.last = performance.now();
  motion.loop = requestAnimationFrame((now) => runFrame(motion, now));
}

/**
 * A surface that tilts toward the pointer on a spring, grows a little, catches a sheen under the cursor and casts a shadow against
 * the tilt; on leave it springs back to rest. Give the returned ref and style to the still wrapper that takes the pointer; its
 * children marked data-tilt="surface" | "sheen" | "shadow" move. Only transform and opacity are written, straight to the elements
 * (no re-render), and the animation frame loop runs only while something moves. Under prefers-reduced-motion it stays still.
 */
export function useSurfaceTilt(): { ref: (node: HTMLSpanElement | null) => void; style: CSSProperties } {
  const [wrapper, setWrapper] = useState<HTMLSpanElement | null>(null);
  useEffect(() => {
    if (!wrapper) return;
    const part = (name: Part) => wrapper.querySelector<HTMLElement>(`[data-tilt="${name}"]`);
    const motion: Motion = {
      x: spring(), y: spring(), hover: spring(), pointer: null, loop: 0, last: 0,
      parts: { wrapper, surface: part("surface"), sheen: part("sheen"), shadow: part("shadow") },
    };
    const follow = (event: PointerEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      motion.pointer = { clientX: event.clientX, clientY: event.clientY };
      motion.hover.target = 1;
      startMotion(motion);
    };
    const rest = () => {
      motion.pointer = null;
      motion.x.target = motion.y.target = motion.hover.target = 0;
      startMotion(motion);
    };
    const listeners = [["pointerenter", follow], ["pointermove", follow], ["pointerleave", rest], ["pointercancel", rest]] as const;
    listeners.forEach(([type, listener]) => wrapper.addEventListener(type, listener));
    return () => {
      listeners.forEach(([type, listener]) => wrapper.removeEventListener(type, listener));
      cancelAnimationFrame(motion.loop);
    };
  }, [wrapper]);
  return { ref: setWrapper, style: { perspective: FEEL.perspectivePx } };
}
