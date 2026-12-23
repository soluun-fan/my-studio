import type { OutlineSegment } from "@/types/pattern";

/** The outline with the edges named in `names` renamed `<name><suffix>` (`shoulder` → `shoulderLeft`); the rest kept as they are. */
export function withEdgeSuffix(outline: readonly OutlineSegment[], suffix: string, names: readonly string[]): OutlineSegment[] {
  return outline.map((segment) => (segment.edge && names.includes(segment.edge) ? { ...segment, edge: segment.edge + suffix } : segment));
}
