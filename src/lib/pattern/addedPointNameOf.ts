/** An added point's name (`<segment key>+<n>`) read back, or null for a drafted point's name. */
export function addedPointNameOf(name: string): { segment: string; index: number } | null {
  const cut = name.lastIndexOf("+");
  if (cut < 0) return null;
  const index = Number(name.slice(cut + 1));
  return Number.isInteger(index) && index >= 0 ? { segment: name.slice(0, cut), index } : null;
}
