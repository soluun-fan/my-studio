import { LIVE_SEWING_SPEED } from "@/lib/constants";
import { dressedLastSplit } from "@/lib/garment/dressedLastSplit";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { LiveDressedCloth } from "@/lib/garment/LiveDressedCloth";
import { liveClothOf } from "@/lib/garment/liveClothOf";
import type { LiveCommand, LiveMessage, LiveRequest } from "@/types/live";

/** Longest (ms) the cloth is worked on before the hand's next move is listened for, and the time between frames. */
const SLICE = 12;
const FRAME = 1000 / 40;

// Browser worker: sews and drapes the garment off the page's main thread, keeping pace with the clock.
let cloth: LiveCloth | LiveDressedCloth | null = null;
// The request it started from, and the parts last told to the page (dressed-last pieces add theirs later).
let started: LiveRequest | null = null, toldParts = -1;
let isRunning = false;
// A run out of sight (`isQuick`) is not kept to the clock: every slice is spent on the cloth until it is still.
let isQuick = false;
let lastRun = 0, owed = 0, lastFrame = 0;

const tell = (message: LiveMessage, transfer: Transferable[] = []) => self.postMessage(message, { transfer });
const ready = (shown: LiveCloth | LiveDressedCloth) => {
  toldParts = shown instanceof LiveDressedCloth ? shown.partsVersion : 0;
  tell({ type: "ready", parts: shown.parts, threads: shown.threads, stages: shown instanceof LiveCloth ? shown.stages : undefined });
};
const show = (shown: LiveCloth | LiveDressedCloth) => {
  if (shown instanceof LiveDressedCloth && shown.partsVersion !== toldParts) ready(shown);
  const frame = shown.frame();
  tell({ type: "frame", ...frame }, frame.body ? [frame.positions.buffer, frame.body.buffer] : [frame.positions.buffer]);
};

function run() {
  if (!cloth) return;
  const started = performance.now();
  // Time the solver could not keep up with is dropped: slow motion, never a growing backlog.
  owed = Math.min(owed + ((started - lastRun) / 1000) * (cloth.phase === "sewing" ? LIVE_SEWING_SPEED : 1), 0.05);
  lastRun = started;
  while ((isQuick || owed >= LiveCloth.substep) && cloth.phase !== "still" && performance.now() - started < SLICE) {
    cloth.step();
    owed = Math.max(0, owed - LiveCloth.substep);
  }
  const isStill = cloth.phase === "still";
  if (isStill) isQuick = false;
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
      started = data.request;
      isQuick = Boolean(data.isQuick);
      cloth = liveClothOf(data.request);
      ready(cloth);
      show(cloth);
    } else if (data.type === "recut" && cloth) {
      // Dressed last turned on or off: the other kind of cloth, started afresh.
      if (started && Boolean(dressedLastSplit(data.spec)) !== cloth instanceof LiveDressedCloth) cloth = liveClothOf({ ...started, spec: data.spec, carried: undefined });
      else cloth.recut(data.spec);
      ready(cloth);
      show(cloth);
    } else if (data.type === "fabric") cloth?.changeFabric(data);
    else if (data.type === "grab") cloth?.grab(data.point);
    else if (data.type === "drag") cloth?.drag(data.to);
    else if (data.type === "unpin") cloth?.clearPins();
    else if (data.type === "release") cloth?.release(data.pin);
    else if (data.type === "nextStage" && cloth instanceof LiveCloth) cloth.nextStage();
    wake();
  } catch {
    cloth = null;
    tell({ type: "failed" });
  }
};
