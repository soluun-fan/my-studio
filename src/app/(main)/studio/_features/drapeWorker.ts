import { parentPort } from "node:worker_threads";
import { drapeGarment } from "@/lib/garment/drapeGarment";
import type { DrapeRequest } from "@/types/drape";
import { storedUnderLayers } from "./storedUnderLayers";

/** How often (ms) a drape tells the pool it is still working, so a long garment is not taken for a stuck one. */
const BEAT_MS = 5_000;

// Server worker thread: one drape request in, the finished garment as JSON out. Runs off the server's main thread, so
// pages keep loading while cloth settles. An outfit's under-layers are kept on disk between requests (`storedUnderLayers`).
parentPort?.on("message", (request: DrapeRequest) => {
  let last = Date.now();
  const beat = () => {
    if (Date.now() - last < BEAT_MS) return;
    last = Date.now();
    parentPort?.postMessage({ isWorking: true });
  };
  parentPort?.postMessage(JSON.stringify(drapeGarment(request, beat, storedUnderLayers ?? undefined)));
});
