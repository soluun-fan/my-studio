import type { FabricPixels, FabricWeave } from "@/types/fabric";

let worker: Worker | null = null;
let lastId = 0;
const waiting = new Map<number, (pixels: FabricPixels) => void>();

/** Has the fabric worker (one for the page, started on first use) draw a fabric in a colour. */
export function requestFabric(weave: FabricWeave, hex: string): Promise<FabricPixels> {
  if (!worker) {
    worker = new Worker(new URL("./fabricWorker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<{ id: number; pixels: FabricPixels }>) => {
      waiting.get(data.id)?.(data.pixels);
      waiting.delete(data.id);
    };
  }
  const id = ++lastId;
  worker.postMessage({ id, weave, hex });
  return new Promise((resolve) => waiting.set(id, resolve));
}
