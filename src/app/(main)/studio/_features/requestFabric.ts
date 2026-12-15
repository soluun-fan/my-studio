import type { FabricDye, FabricMipmaps, FabricWeave } from "@/types/fabric";

let worker: Worker | null = null;
let lastId = 0;
// Mirrored pieces and switching between settled/live views share immutable pixels.
const cached = new Map<string, Promise<FabricMipmaps>>();
const KEPT = 8;
const waiting = new Map<number, (maps: FabricMipmaps) => void>();

/** Has the fabric worker (one for the page, started on first use) draw a fabric in its colours, each map with its smaller versions. */
export function requestFabric(weave: FabricWeave, dye: FabricDye): Promise<FabricMipmaps> {
  const key = JSON.stringify([weave, dye]);
  const known = cached.get(key);
  if (known) return known;
  if (!worker) {
    worker = new Worker(new URL("./fabricWorker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<{ id: number; maps: FabricMipmaps }>) => {
      waiting.get(data.id)?.(data.maps);
      waiting.delete(data.id);
    };
  }
  const id = ++lastId;
  worker.postMessage({ id, weave, dye });
  const promise = new Promise<FabricMipmaps>((resolve) => waiting.set(id, resolve));
  cached.set(key, promise);
  if (cached.size > KEPT) cached.delete(cached.keys().next().value!);
  return promise;
}
