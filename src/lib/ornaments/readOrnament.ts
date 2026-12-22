import { heldPart } from "@/lib/pattern/heldPart";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import { READ_PART_SIZES } from "@/lib/parts/readPartSizes";
import type { TeePhotoReading } from "@/types/ai";
import type { AddedPart, AddedPartId, PatchLook, TrimEdge } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { trimEdgesOf } from "./trimEdgesOf";

type ReadPart = NonNullable<TeePhotoReading["parts"]>[number];
const TRIM_EDGES: Partial<Record<ReadPart["on"], TrimEdge>> = { opening: "opening", collar_edge: "collarEdge", sleeve_hem: "sleeveHem", hem: "hem" };
const LOOKS: Partial<Record<ReadPart["name"], PatchLook>> = { bow: "bow", ribbon_tie: "ribbonTie", round_patch: "circle", diamond_patch: "diamond" };
/** How high a bow or appliqué sits on the front or back (a share of it), by the edge it was read near. */
const HEIGHT: Partial<Record<ReadPart["on"], number>> = { neckline: 0.15, waist: 0.45 };
/** A bow is wider than deep, a ribbon tie deeper than wide; appliqués as wide as deep. Our own shares. TODO(pattern-maker) */
const BOX: Record<PatchLook, [number, number]> = { bow: [1, 0.75], ribbonTie: [0.55, 1], circle: [1, 1], diamond: [1, 1.1] };

/**
 * An ornament a photo reader or the describe-it box named (D-73), in words, as a part this garment can take: a binding round a deel edge
 * it has, knot buttons down its opening, a bow, ribbon tie or appliqué on the front or back (high up when read at the neckline). Its
 * size comes from our table (`READ_PART_SIZES`). Undefined when the garment has no place for it.
 */
export function readOrnament(part: ReadPart, spec: GarmentSpec, id: AddedPartId): AddedPart | undefined {
  const trims = trimEdgesOf(spec);
  if (part.name === "binding") {
    const on = TRIM_EDGES[part.on] ?? (part.on === "neckline" ? "collarEdge" : undefined);
    return on && trims.includes(on) ? heldPart({ id, kind: "binding", source: "photo", on, width: READ_PART_SIZES.binding[part.depth] }) : undefined;
  }
  if (part.name === "knot_buttons") return trims.includes("opening") ? heldPart({ id, kind: "knots", source: "photo", on: "opening", count: READ_PART_SIZES.knots[part.depth] }) : undefined;
  const look = LOOKS[part.name];
  if (!look || !partEdgesOf(spec).length) return undefined;
  const side = READ_PART_SIZES.patch[part.depth], [across, down] = BOX[look];
  return heldPart({ id, kind: "patch", source: "photo", look, on: part.on === "back" ? "back" : "front", at: { x: 0.5, y: HEIGHT[part.on] ?? 0.4 }, width: side * across, depth: side * down });
}
