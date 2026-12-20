import { Worker } from "node:worker_threads";
import { EVERYDAY_FABRICS } from "@/lib/cloth/everydayFabrics";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { DrapeRequest } from "@/types/drape";
import { DrapeWorkerPool } from "./DrapeWorkerPool";
// Not called here (the worker runs it): it ties this module to the cloth engine, so while developing, an edit to the
// engine reloads this module and forgets the garments draped by the old one.
import "@/lib/garment/drapeGarment";

/** One garment being draped or already draped. `waiting` counts the visitors who want it now; 0 = draped ahead. */
type Order = { request: DrapeRequest; waiting: number; isStarted: boolean; isDone: boolean; garment: Promise<string>; start: () => void; cancel: () => void };

/** Finished garments remembered (about 0.4 MB each), and the longest queue of visitors before new ones are turned away. */
const MOST_REMEMBERED = 96;
const LONGEST_QUEUE = 24;
/** How long (ms) a garment nobody waits for any more is kept going, in case it is asked for again. */
const REASK_MS = 1_500;

const pool = new DrapeWorkerPool<DrapeRequest>(() => new Worker(new URL("./drapeWorker.ts", import.meta.url)));
const orders = new Map<string, Order>();
/** Garments being draped ahead now. One at a time: three beside it made the garment a visitor waits for take two thirds longer. */
let ahead = 0;
const queued = () => [...orders].filter(([, order]) => !order.isStarted);

/**
 * A dress form drapes the same with its body shown or hidden, so both share one garment; what is worn underneath makes another,
 * and so do outline points moved by hand and lines drawn as folds, and a tee's hem style.
 */
const keyOf = ({ spec, fabric, tuning, pieceFabrics, pieceContacts, mannequin, construction, under, outfit, quality, trims }: DrapeRequest) => {
  const { measurements: m, style } = spec;
  const display = mannequin.kind === "form" && mannequin.display === "none" ? "shoulders" : mannequin.display;
  return [garmentKind(spec), m.chest, m.waist, m.hip, m.length, m.sleeve, style.fit, style.neckline, style.skirt ?? "straight", Boolean(style.hasSash), style.collar ?? "none", style.closure ?? "buttons", style.sleeveStyle ?? "setIn", Boolean(style.hasCuffs), Boolean(style.hasPocket), style.sleeveStyle ?? "setIn", style.seamAllowance, JSON.stringify(spec.pointMoves ?? null), JSON.stringify(spec.pieceScales ?? null), JSON.stringify(spec.pieceParticles ?? null), JSON.stringify(spec.outlineEdits ?? null), JSON.stringify(spec.freePieces ?? null), Boolean(spec.isDrawnOnly), JSON.stringify(spec.seams ?? null), JSON.stringify(spec.internalLines?.filter((line) => line.use === "fold") ?? null), JSON.stringify(spec.arrangement ?? null), fabric, JSON.stringify(tuning ?? null), JSON.stringify(pieceFabrics ?? null), JSON.stringify(pieceContacts ?? null), JSON.stringify({ ...mannequin, display }), construction, JSON.stringify(under ?? null), JSON.stringify(outfit ?? null), quality ?? "normal", JSON.stringify(trims ?? null), style.hem ?? "straight", Boolean(style.hasSideSlits)].join("|");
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
  const stop = new AbortController();
  // A newer order for the same garment may have taken this one's place by the time it fails.
  const fail = (error: unknown) => { if (orders.get(key) === order) orders.delete(key); reject(error); };
  const order: Order = {
    request, waiting: 0, isStarted: false, isDone: false, garment: promise,
    start: () => {
      const share = order.waiting > 0 ? 0 : 1;
      order.isStarted = true;
      ahead += share;
      void pool.run(request, stop.signal).then((garment) => { order.isDone = true; resolve(garment); }, fail).finally(() => { ahead -= share; startNext(); });
    },
    // Wanted by nobody any more: dropped from the queue, or its worker stopped, which frees a core for what is wanted now.
    cancel: () => { if (order.isDone) return; stop.abort(); fail(new Error("No longer wanted")); },
  };
  // A garment draped ahead has nobody listening; its failure must not bring the server down.
  promise.catch(() => undefined);
  orders.set(key, order);
  return order;
}

/** The other everyday fabrics on the same garment and mannequin: what visitors try next, draped ahead one by one. */
function drapeOtherFabrics(request: DrapeRequest) {
  queued().forEach(([, order]) => { if (order.waiting === 0) order.cancel(); });
  EVERYDAY_FABRICS.forEach((fabric) => placeOrder({ ...request, fabric, tuning: undefined }));
  startNext();
}

/**
 * The draped garment as JSON, from memory when it has been draped before. Visitors asking for the same garment share one
 * drape; `signal` (the visitor left or chose something else) drops it, and stops it if it has started. Null when too busy.
 */
export async function getDrapedGarment(request: DrapeRequest, signal: AbortSignal): Promise<string | null> {
  if (!orders.has(keyOf(request)) && queued().filter(([, order]) => order.waiting > 0).length >= LONGEST_QUEUE) return null;
  const order = placeOrder(request);
  order.waiting++;
  // A garment draped ahead gives way to one a visitor waits for.
  if (!order.isDone) for (const [, other] of orders) if (other !== order && other.waiting === 0 && other.isStarted && !other.isDone) other.cancel();
  // Asked for again at once (React does so while developing), a drape just left goes on.
  const leave = () => { order.waiting--; setTimeout(() => { if (order.waiting === 0) order.cancel(); }, REASK_MS); };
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
