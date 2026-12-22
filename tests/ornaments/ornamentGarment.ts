import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { AddedPart } from "@/types/addedPart";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

/** An ornament as a test writes it: no id or source yet. */
export type DrawnPart = AddedPart extends infer Part ? (Part extends AddedPart ? Omit<Part, "id" | "source"> : never) : never;

/** A garment of a kind (the deel as the deel drape tests wear it: 140 cm, sleeves 76 cm) wearing ornaments (D-71), numbered in order (`part-1` …). */
export function ornamentGarment(kind: GarmentKind, parts: DrawnPart[]): GarmentSpec {
  const spec = applyGarmentKind(DEFAULT_SPEC, kind);
  const measurements = kind === "deel" ? { ...spec.measurements, length: 140, sleeve: 76 } : spec.measurements;
  return { ...spec, measurements, addedParts: parts.map((part, k) => ({ ...part, id: `part-${k + 1}`, source: "user" }) as AddedPart) };
}
