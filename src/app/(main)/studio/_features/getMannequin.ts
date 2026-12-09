import { Worker } from "node:worker_threads";
import type { MannequinRequest } from "@/types/mannequin";
import { DrapeWorkerPool } from "./DrapeWorkerPool";
// Not called here (the worker runs it): while developing, an edit to the mannequin reloads this module and forgets old ones.
import "@/lib/mannequin/buildMannequin";

/** Finished mannequins remembered (about 0.5 MB each), and the longest queue before new visitors are turned away. */
const MOST_REMEMBERED = 48;
const LONGEST_QUEUE = 24;

const pool = new DrapeWorkerPool<MannequinRequest>(() => new Worker(new URL("./mannequinWorker.ts", import.meta.url)));
const made = new Map<string, Promise<string>>();
const waiting: (() => void)[] = [];

async function make(request: MannequinRequest): Promise<string> {
  if (pool.free === 0) await new Promise<void>((resolve) => waiting.push(resolve));
  try {
    return await pool.run(request);
  } finally {
    waiting.shift()?.();
  }
}

/** The mannequin's mesh as JSON, made once and remembered. Null when too busy. */
export async function getMannequin(request: MannequinRequest): Promise<string | null> {
  const { measurements: { chest, waist, hip, length }, mannequin: { kind, gender, display, pose, height } } = request;
  const key = [chest, waist, hip, length, kind, gender, display, pose, height ?? ""].join("|");
  const known = made.get(key);
  if (!known && waiting.length >= LONGEST_QUEUE) return null;
  const mesh = known ?? make(request);
  // Most recently used last; a failed one is forgotten, so trying again works.
  made.delete(key);
  made.set(key, mesh);
  if (!known) mesh.catch(() => made.delete(key));
  for (const oldest of made.keys()) { if (made.size <= MOST_REMEMBERED) break; made.delete(oldest); }
  return mesh;
}
