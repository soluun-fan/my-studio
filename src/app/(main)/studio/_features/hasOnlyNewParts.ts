/** A piece's key of a generated part: its id, and which of its panels or sides (`part-1`, `part-1-2`, `part-2Left`). */
const PART_KEY = /^part-\d/;

/** Whether a garment cut anew is the same one but for its generated parts: what is on screen can stay while the new part is sewn on. */
export function hasOnlyNewParts(before: readonly { key: string }[], now: readonly { key: string }[]): boolean {
  const own = (parts: readonly { key: string }[]) => parts.map(({ key }) => key).filter((key) => !PART_KEY.test(key)).join();
  return own(before) === own(now);
}
