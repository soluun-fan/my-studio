import type { FabricDye, FabricMipmaps, FabricWeave } from "@/types/fabric";

let worker: Worker | null = null;
let lastId = 0;
const waiting = new Map<number, (maps: FabricMipmaps) => void>();

/** Has the fabric worker (one for the page, started on first use) draw a fabric in its colours, each map with its smaller versions. */
export function requestFabric(weave: FabricWeave, dye: FabricDye): Promise<FabricMipmaps> {
  if (!worker) {
    worker = new Worker(new URL("./fabricWorker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<{ id: number; maps: FabricMipmaps }>) => {
      waiting.get(data.id)?.(data.maps);
      waiting.delete(data.id);
    };
  }
  const id = ++lastId;
  worker.postMessage({ id, weave, dye });
  return new Promise((resolve) => waiting.set(id, resolve));
}
