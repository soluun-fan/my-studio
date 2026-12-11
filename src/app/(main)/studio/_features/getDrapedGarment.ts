import { Worker } from "node:worker_threads";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { DrapeRequest } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import { DrapeWorkerPool } from "./DrapeWorkerPool";
// Not called here (the worker runs it): it ties this module to the cloth engine, so while developing, an edit to the
// engine reloads this module and forgets the garments draped by the old one.
import "@/lib/garment/drapeGarment";

/** One garment being draped or already draped. `waiting` counts the visitors who want it now; 0 = draped ahead. */
type Order = { request: DrapeRequest; waiting: number; isStarted: boolean; garment: Promise<string>; start: () => void; cancel: () => void };

/** Finished garments remembered (about 0.4 MB each), and the longest queue of visitors before new ones are turned away. */
const MOST_REMEMBERED = 96;
const LONGEST_QUEUE = 24;

const pool = new DrapeWorkerPool<DrapeRequest>(() => new Worker(new URL("./drapeWorker.ts", import.meta.url)));
const orders = new Map<string, Order>();
/** Garments being draped ahead now. One at a time: three beside it made the garment a visitor waits for take two thirds longer. */
let ahead = 0;
const queued = () => [...orders].filter(([, order]) => !order.isStarted);

/** A dress form drapes the same with its body shown or hidden, so both share one garment; what is worn underneath makes another. */
const keyOf = ({ spec, fabric, mannequin, construction, under }: DrapeRequest) => {
  const { measurements: m, style } = spec;
  const display = mannequin.kind === "form" && mannequin.display === "none" ? "shoulders" : mannequin.display;
  return [garmentKind(spec), m.chest, m.waist, m.hip, m.length, m.sleeve, style.fit, style.neckline, style.skirt ?? "straight", Boolean(style.hasSash), style.seamAllowance, fabric, JSON.stringify({ ...mannequin, display }), construction, JSON.stringify(under ?? null), JSON.stringify(spec.deel ?? null)].join("|");
};

/** Starts the garments visitors wait for, newest choice first; garments draped ahead leave them a free worker and most of the machine. */
function startNext() {
  while (pool.free > 0) {
    const waiting = queued();
    const next = waiting.findLast(([, order]) => order.waiting > 0) ?? (pool.free > 1 && ahead === 0 ? waiting[0] : undefined);
    if (!next) return;
    next[1].start();
  }
}

function placeOrder(request: DrapeRequest): Order {
  const key = keyOf(request);
  const known = orders.get(key);
  if (known) return known;
  const { promise, resolve, reject } = Promise.withResolvers<string>();
  const fail = (error: unknown) => { orders.delete(key); reject(error); };
  const order: Order = {
    request, waiting: 0, isStarted: false, garment: promise,
    start: () => {
      const share = order.waiting > 0 ? 0 : 1;
      order.isStarted = true;
      ahead += share;
      void pool.run(request).then(resolve, fail).finally(() => { ahead -= share; startNext(); });
    },
    cancel: () => fail(new Error("No longer wanted")),
  };
  // A garment draped ahead has nobody listening; its failure must not bring the server down.
  promise.catch(() => undefined);
  orders.set(key, order);
  return order;
}

/** The other fabrics on the same garment and mannequin: what visitors try next, draped ahead one by one. */
function drapeOtherFabrics(request: DrapeRequest) {
  // A deel takes ~90 s a fabric: draping seven more ahead would hold the machine for ten minutes.
  if (garmentKind(request.spec) === "deel") return;
  queued().forEach(([, order]) => { if (order.waiting === 0) order.cancel(); });
  (Object.keys(FABRIC_PRESETS) as FabricId[]).forEach((fabric) => placeOrder({ ...request, fabric }));
  startNext();
}

/**
 * The draped garment as JSON, from memory when it has been draped before. Visitors asking for the same garment share one
 * drape; `signal` (the visitor left or chose something else) drops it if it has not started. Null when too busy.
 */
export async function getDrapedGarment(request: DrapeRequest, signal: AbortSignal): Promise<string | null> {
  if (!orders.has(keyOf(request)) && queued().filter(([, order]) => order.waiting > 0).length >= LONGEST_QUEUE) return null;
  const order = placeOrder(request);
  order.waiting++;
  const leave = () => { order.waiting--; if (order.waiting === 0 && !order.isStarted) order.cancel(); };
  signal.addEventListener("abort", leave, { once: true });
  // Most recently used last: the oldest finished garment is forgotten first.
  orders.delete(keyOf(request));
  orders.set(keyOf(request), order);
  startNext();
  try {
    const garment = await order.garment;
    for (const [key, old] of orders) { if (orders.size <= MOST_REMEMBERED) break; if (old.isStarted && old !== order && old.waiting === 0) orders.delete(key); }
    if (!signal.aborted) drapeOtherFabrics(request);
    return garment;
  } finally {
    signal.removeEventListener("abort", leave);
    if (!signal.aborted) order.waiting--;
  }
}
