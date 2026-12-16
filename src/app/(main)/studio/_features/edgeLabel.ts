/** Words for an edge's parts: the base names (`segments.edges`), and the sides and parts the 3D garment adds to them. */
type EdgeWords = { edges: Record<string, string>; left: string; right: string; upper: string; lower: string; numbered: string };

const PARTS = [["Left", "left"], ["Right", "right"], ["Top", "upper"], ["Low", "lower"]] as const;

/**
 * How an edge the 3D garment names (`sideLeft`, `armholeTop`, `hem`, a drawn piece's `s3`) reads to the user: the edge's own
 * word, then which part and side, e.g. "Armhole, upper, left". An unknown name is shown as it is.
 */
export function edgeLabel(name: string, words: EdgeWords): string {
  const numbered = /^s(\d+)$/.exec(name);
  if (numbered) return words.numbered.replace("{n}", numbered[1]);
  // Parts come off from the end, a side before a part of the edge (`armholeTopLeft`: armhole, upper, left).
  const parts: string[] = [];
  let base = name;
  for (let found = true; found;) {
    const part = PARTS.find(([suffix]) => base.endsWith(suffix) && base.length > suffix.length);
    found = Boolean(part);
    if (part) { parts.unshift(words[part[1]]); base = base.slice(0, -part[0].length); }
  }
  return [words.edges[base] ?? base, ...parts].join(", ");
}
