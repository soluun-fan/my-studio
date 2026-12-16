import { LiveCloth } from "@/lib/garment/LiveCloth";
import type { LiveCommand, LiveMessage } from "@/types/live";

/** Longest (ms) the cloth is worked on before the hand's next move is listened for, and the time between frames. */
const SLICE = 12;
const FRAME = 1000 / 40;
/** Sewing is shown slower than it happens, so the threads can be followed. */
const SEWING_SPEED = 0.45;

// Browser worker: sews and drapes the garment off the page's main thread, keeping pace with the clock.
let cloth: LiveCloth | null = null;
let isRunning = false;
let lastRun = 0, owed = 0, lastFrame = 0;

const tell = (message: LiveMessage, transfer: Transferable[] = []) => self.postMessage(message, { transfer });
const show = (shown: LiveCloth) => {
  const frame = shown.frame();
  tell({ type: "frame", ...frame }, frame.body ? [frame.positions.buffer, frame.body.buffer] : [frame.positions.buffer]);
};

function run() {
  if (!cloth) return;
  const started = performance.now();
  // Time the solver could not keep up with is dropped: slow motion, never a growing backlog.
  owed = Math.min(owed + ((started - lastRun) / 1000) * (cloth.phase === "sewing" ? SEWING_SPEED : 1), 0.05);
  lastRun = started;
  while (owed >= LiveCloth.substep && cloth.phase !== "still" && performance.now() - started < SLICE) {
    cloth.step();
    owed -= LiveCloth.substep;
  }
  const isStill = cloth.phase === "still";
  if (isStill || started - lastFrame >= FRAME) { show(cloth); lastFrame = started; }
  isRunning = !isStill;
  if (isRunning) setTimeout(guarded, 1);
}

function guarded() {
  try {
    run();
  } catch {
    cloth = null;
    tell({ type: "failed" });
  }
}

function wake() {
  if (isRunning || !cloth) return;
  isRunning = true;
  lastRun = performance.now();
  owed = 0;
  guarded();
}

self.onmessage = ({ data }: MessageEvent<LiveCommand>) => {
  try {
    if (data.type === "start") {
      cloth = new LiveCloth(data.request);
      tell({ type: "ready", parts: cloth.parts, threads: cloth.threads });
      show(cloth);
    } else if (data.type === "recut" && cloth) {
      cloth.recut(data.spec);
      tell({ type: "ready", parts: cloth.parts, threads: cloth.threads });
      show(cloth);
    } else if (data.type === "fabric") cloth?.changeFabric(data);
    else if (data.type === "grab") cloth?.grab(data.point);
    else if (data.type === "drag") cloth?.drag(data.to);
    else if (data.type === "unpin") cloth?.clearPins();
    else if (data.type === "release") cloth?.release(data.pin);
    wake();
  } catch {
    cloth = null;
    tell({ type: "failed" });
  }
};
