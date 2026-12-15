/** A part key (`<segment key>/<n>`) read back: the drafted segment's key and which of its parts. */
export function partKeyOf(partKey: string): { segment: string; part: number } {
  const cut = partKey.lastIndexOf("/");
  return { segment: partKey.slice(0, cut), part: Number(partKey.slice(cut + 1)) };
}
