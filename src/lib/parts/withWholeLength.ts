import { garmentKind } from "@/lib/pattern/garmentKind";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { AddedPart } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";

/** Most of the whole length parts on the hem or sleeve may take up. */
const MOST_SHARE = 0.6;

/** The parts hanging one from the other below an edge. */
function chainBelow(parts: readonly AddedPart[], edge: "hem" | "sleeveHem"): Set<string> {
  const chain = new Set<string>([edge]);
  for (const part of parts) if (part.kind === "edge" && chain.has(part.on)) chain.add(part.id);
  chain.delete(edge);
  return chain;
}

/**
 * The spec so that the garment (or its sleeve) with the parts on its hem is `cm` long in all, as a photo shows it: the garment itself stops
 * short by what hangs below. Parts deeper than their share of it are made shallower. Kept in the garment's range, to 0.5 cm.
 */
export function withWholeLength(spec: GarmentSpec, key: "length" | "sleeve", cm: number): GarmentSpec {
  const range = KIND_MEASUREMENT_FIELDS[garmentKind(spec)].find((field) => field.key === key);
  if (!range) return spec;
  const parts = spec.addedParts ?? [], chain = chainBelow(parts, key === "length" ? "hem" : "sleeveHem");
  const hanging = parts.reduce((sum, part) => sum + (chain.has(part.id) && part.kind === "edge" ? part.depth : 0), 0);
  const share = hanging > cm * MOST_SHARE ? (cm * MOST_SHARE) / hanging : 1;
  const addedParts = share < 1 ? parts.map((part) => (chain.has(part.id) && part.kind === "edge" ? { ...part, depth: Math.max(2, Math.round(part.depth * share * 2) / 2) } : part)) : parts;
  const length = Math.min(range.max, Math.max(range.min, Math.round((cm - hanging * share) * 2) / 2));
  return { ...spec, ...(parts.length && { addedParts }), measurements: { ...spec.measurements, [key]: length } };
}
