import { Worker } from "node:worker_threads";
import { EVERYDAY_FABRICS } from "@/lib/cloth/everydayFabrics";
import type { DrapeRequest } from "@/types/drape";
import { DrapeWorkerPool } from "./DrapeWorkerPool";
import { drapeKeyOf } from "./drapeKeyOf";
import { forgetOldest } from "./forgetOldest";
import { storedDrapes } from "./storedDrapes";
// Not called here (the worker runs it): it ties this module to the cloth engine, so while developing, an edit to the
// engine reloads this module and forgets the garments draped by the old one.
import "@/lib/garment/drapeGarment";

/** One garment being draped or already draped. `waiting` counts the visitors who want it now; 0 = draped ahead. */
export type Order = { request: DrapeRequest; waiting: number; isStarted: boolean; isDone: boolean; bytes: number; garment: Promise<string>; start: () => void; cancel: () => void };

/**
 * Finished garments remembered: at most this many, and this much JSON (bytes; a tee is about 1.9 MB, 4.3 MB at "fitting" quality), the
 * least recently asked for forgotten first. And the longest queue of visitors before new ones are turned away.
 */
const MOST_REMEMBERED = 512, MOST_BYTES = 200 * 1024 * 1024;
const LONGEST_QUEUE = 24;
/** How long (ms) a garment nobody waits for any more is kept going, in case it is asked for again. */
const REASK_MS = 1_500;

const pool = new DrapeWorkerPool<DrapeRequest>(() => new Worker(new URL("./drapeWorker.ts", import.meta.url)));
const orders = new Map<string, Order>();
/** Garments being draped ahead now. One at a time: three beside it made the garment a visitor waits for take two thirds longer. */
let ahead = 0, aheadRound = 0;
const queued = () => [...orders].filter(([, order]) => !order.isStarted);

/** Starts the garments visitors wait for, newest choice first; garments draped ahead leave them a free worker and most of the machine. */
function startNext() {
  while (pool.free > 0) {
    const waiting = queued();
    const next = waiting.findLast(([, order]) => order.waiting > 0) ?? (pool.free > 1 && ahead === 0 ? waiting[0] : undefined);
    if (!next) return;
    next[1].start();
  }
}

/** `stored`: the garment as kept on disk (`storedDrapes`), finished already. */
function placeOrder(request: DrapeRequest, stored?: string | null): Order {
  const key = drapeKeyOf(request);
  const known = orders.get(key);
  if (known) return known;
  const { promise, resolve, reject } = Promise.withResolvers<string>();
  const stop = new AbortController();
  // A newer order for the same garment may have taken this one's place by the time it fails.
  const fail = (error: unknown) => { if (orders.get(key) === order) orders.delete(key); reject(error); };
  const order: Order = {
    request, waiting: 0, isStarted: false, isDone: false, bytes: 0, garment: promise,
    start: () => {
      const share = order.waiting > 0 ? 0 : 1;
      order.isStarted = true;
      ahead += share;
      void pool.run(request, stop.signal).then((garment) => { order.isDone = true; order.bytes = garment.length; resolve(garment); void storedDrapes?.write(key, garment); }, fail).finally(() => { ahead -= share; startNext(); });
    },
    // Wanted by nobody any more: dropped from the queue, or its worker stopped, which frees a core for what is wanted now.
    cancel: () => { if (order.isDone) return; stop.abort(); fail(new Error("No longer wanted")); },
  };
  // A garment draped ahead has nobody listening; its failure must not bring the server down.
  promise.catch(() => undefined);
  orders.set(key, order);
  if (typeof stored === "string") { order.isStarted = order.isDone = true; order.bytes = stored.length; resolve(stored); }
  return order;
}

/** The garment from memory, else from disk (read once, kept in memory), else ordered to be draped. */
async function orderOf(request: DrapeRequest): Promise<Order> {
  const key = drapeKeyOf(request);
  const stored = storedDrapes && !orders.has(key) ? await storedDrapes.read(key).catch(() => null) : null;
  return placeOrder(request, stored);
}

/** The other everyday fabrics on the same garment and mannequin: what visitors try next, draped ahead one by one. */
function drapeOtherFabrics(request: DrapeRequest) {
  queued().forEach(([, order]) => { if (order.waiting === 0) order.cancel(); });
  const round = ++aheadRound;
  // A newer garment's fabrics replace these while disk is read.
  EVERYDAY_FABRICS.forEach((fabric) => { const other = { ...request, fabric, tuning: undefined };
    if (!storedDrapes || orders.has(drapeKeyOf(other))) return void placeOrder(other);
    void storedDrapes.read(drapeKeyOf(other)).catch(() => null).then((stored) => { if (round === aheadRound) { placeOrder(other, stored); startNext(); } });
  });
  startNext();
}

/**
 * The draped garment as JSON, from memory or disk when it has been draped before. Visitors asking for the same garment share one
 * drape; `signal` (the visitor left or chose something else) drops it, and stops it if it has started. Null when too busy.
 * `isAhead` (the warm-up, `warmDrapes`): nobody waits for it, so it is draped ahead, by the same rules, and gives way to visitors.
 */
export async function getDrapedGarment(request: DrapeRequest, signal: AbortSignal, isAhead = false): Promise<string | null> {
  if (isAhead) { const order = await orderOf(request); startNext(); await order.garment; forgetOldest(orders, order, MOST_REMEMBERED, MOST_BYTES); return order.garment; }
  // Gone already (the visitor left while the body was read): an abort listener added now never runs, so the order would
  // count a waiting visitor for ever, never be cancelled and never be forgotten.
  if (signal.aborted) throw signal.reason;
  const stored = storedDrapes && !orders.has(drapeKeyOf(request)) ? await storedDrapes.read(drapeKeyOf(request)).catch(() => null) : null;
  if (signal.aborted) throw signal.reason;
  if (!orders.has(drapeKeyOf(request)) && stored === null && queued().filter(([, order]) => order.waiting > 0).length >= LONGEST_QUEUE) return null;
  const order = placeOrder(request, stored);
  order.waiting++;
  // A garment draped ahead gives way to one a visitor waits for.
  if (!order.isDone) for (const [, other] of orders) if (other !== order && other.waiting === 0 && other.isStarted && !other.isDone) other.cancel();
  // Asked for again at once (React does so while developing), a drape just left goes on.
  const leave = () => { order.waiting--; setTimeout(() => { if (order.waiting === 0) order.cancel(); }, REASK_MS); };
  signal.addEventListener("abort", leave, { once: true });
  // Most recently used last: the oldest finished garment is forgotten first.
  orders.delete(drapeKeyOf(request));
  orders.set(drapeKeyOf(request), order);
  startNext();
  try {
    const garment = await order.garment;
    forgetOldest(orders, order, MOST_REMEMBERED, MOST_BYTES);
    if (!signal.aborted) drapeOtherFabrics(request);
    return garment;
  } finally {
    signal.removeEventListener("abort", leave);
    if (!signal.aborted) order.waiting--;
  }
}
