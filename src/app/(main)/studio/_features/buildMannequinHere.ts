import type { MannequinMesh, MannequinRequest } from "@/types/mannequin";

/** Longest (ms) a build may take on a slow computer before the server is asked instead. */
const LONGEST = 20_000;

let worker: Worker | null = null;
let nextId = 0;
const waiting = new Map<number, (mesh: MannequinMesh | null) => void>();

function workerOf(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./browserMannequinWorker.ts", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }: MessageEvent<{ id: number; mesh: MannequinMesh | null }>) => {
    waiting.get(data.id)?.(data.mesh);
    waiting.delete(data.id);
  };
  // A worker that cannot start answers nothing: every build waiting on it falls back to the server.
  worker.onerror = () => { for (const answer of waiting.values()) answer(null); waiting.clear(); worker = null; };
  return worker;
}

/**
 * The mannequin built on this computer in a browser worker (plan P4), from the same public body file and code the server uses.
 * Null when this browser cannot (no workers, a failed build, or too slow): the caller then asks the server.
 */
export function buildMannequinHere(request: MannequinRequest): Promise<MannequinMesh | null> {
  if (typeof Worker === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const id = nextId++;
    const timer = setTimeout(() => { waiting.delete(id); resolve(null); }, LONGEST);
    waiting.set(id, (mesh) => { clearTimeout(timer); resolve(mesh); });
    try {
      workerOf().postMessage({ id, request });
    } catch {
      clearTimeout(timer); waiting.delete(id); resolve(null);
    }
  });
}
