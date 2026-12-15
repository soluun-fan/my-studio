"use client";

/** Keys pressed closer together than this (ms) are one burst: arrow keys on a slider, digits typed into a field. */
const BURST_GAP = 800;

let gesture = 0;
let lastKeyAt = 0;
let lastKeyTarget: EventTarget | null = null;
let isListening = false;

function listen() {
  if (isListening || typeof window === "undefined") return;
  isListening = true;
  window.addEventListener("pointerdown", () => { gesture += 1; }, { capture: true });
  window.addEventListener("keydown", (event) => {
    if (event.timeStamp - lastKeyAt > BURST_GAP || event.target !== lastKeyTarget) gesture += 1;
    lastKeyAt = event.timeStamp;
    lastKeyTarget = event.target;
  }, { capture: true });
}

/**
 * The user's present gesture: a number that changes with each press of the pointer and each burst of keys, so the history can
 * keep everything one drag or one burst did as one step. 0 until the first input: changes before it are the page loading.
 */
export function currentGesture(): number {
  listen();
  return gesture;
}
