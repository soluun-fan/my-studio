import { DEFAULT_SPEC } from "@/lib/constants";
import type { AddedPart, EdgePart, PatchPart } from "@/types/addedPart";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

/** Lengths (cm) the garments are tried at. */
const LENGTH: Record<GarmentKind, number> = { tee: 62, dress: 90, skirt: 50, pants: 95, deel: 120, jacket: 62, vest: 58 };
type Drawn = Omit<EdgePart, "id" | "source"> | Omit<PatchPart, "id" | "source">;

/** A garment of a kind wearing generated parts, numbered in order (`part-1` …), for the tests. */
export function partGarment(kind: GarmentKind, parts: Drawn[], style: Partial<GarmentSpec["style"]> = {}): GarmentSpec {
  return {
    ...DEFAULT_SPEC, kind, style: { ...DEFAULT_SPEC.style, ...style }, measurements: { ...DEFAULT_SPEC.measurements, length: LENGTH[kind] },
    addedParts: parts.map((part, k) => ({ ...part, id: `part-${k + 1}`, source: "user" }) as AddedPart),
  };
}
