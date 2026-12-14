import { parentPort } from "node:worker_threads";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import type { MannequinMesh, MannequinRequest } from "@/types/mannequin";

/** Sent to 0.1 mm. */
const round = (value: number) => Math.round(value * 1e4) / 1e4;

// Server worker thread: one mannequin request in, its mesh as JSON out (see drapeWorker).
parentPort?.on("message", (request: MannequinRequest) => {
  const { surface, neckEnd, bottomEnd } = buildMannequin(request);
  const mesh: MannequinMesh = { position: Array.from(surface.positions, round), index: Array.from(surface.triangles), neckEnd, bottomEnd };
  parentPort?.postMessage(JSON.stringify(mesh));
});
