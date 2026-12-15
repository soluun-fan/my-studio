"use client";

/** Thumbnails made so far (data URLs), by what they show; the same request is never drawn twice in a visit. */
const made = new Map<string, Promise<string>>();
let last: Promise<unknown> = Promise.resolve();

/**
 * Makes a thumbnail after the ones asked for before it, one at a time, so the Library's drapes never crowd the server's drape of
 * the garment being worked on. The same `key` gives the same promise; a failed one may be asked for again.
 */
export function queueThumbnail(key: string, make: () => Promise<string>): Promise<string> {
  const known = made.get(key);
  if (known) return known;
  const next = last.then(make, make);
  last = next.catch(() => undefined);
  made.set(key, next);
  next.catch(() => made.delete(key));
  return next;
}
