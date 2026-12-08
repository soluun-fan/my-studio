import type { FabricDye, FabricPixels, FabricWeave } from "@/types/fabric";

let worker: Worker | null = null;
let lastId = 0;
const waiting = new Map<number, (pixels: FabricPixels) => void>();

/** Has the fabric worker (one for the page, started on first use) draw a fabric in its colours. */
export function requestFabric(weave: FabricWeave, dye: FabricDye): Promise<FabricPixels> {
  if (!worker) {
    worker = new Worker(new URL("./fabricWorker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<{ id: number; pixels: FabricPixels }>) => {
      waiting.get(data.id)?.(data.pixels);
      waiting.delete(data.id);
    };
  }
  const id = ++lastId;
  worker.postMessage({ id, weave, dye });
  return new Promise((resolve) => waiting.set(id, resolve));
}
