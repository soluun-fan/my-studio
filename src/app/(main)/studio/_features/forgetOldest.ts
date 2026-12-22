import type { Order } from "./getDrapedGarment";

/**
 * Forgets the least recently asked for finished garments nobody waits for until at most `mostRemembered` are kept and their JSON
 * is at most `mostBytes`; never `keep`. `orders` is in order of use, least recent first.
 */
export function forgetOldest(orders: Map<string, Order>, keep: Order, mostRemembered: number, mostBytes: number) {
  let bytes = 0;
  for (const [, order] of orders) bytes += order.bytes;
  for (const [key, old] of orders) {
    if (orders.size <= mostRemembered && bytes <= mostBytes) return;
    if (!old.isStarted || old === keep || old.waiting > 0) continue;
    orders.delete(key);
    bytes -= old.bytes;
  }
}
