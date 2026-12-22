import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import { heldPart } from "@/lib/pattern/heldPart";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import type { TeePhotoReading } from "@/types/ai";
import type { AddedPart, AddedPartId, EdgePart, KeptLook, PartEdge } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { READ_PART_SIZES } from "./readPartSizes";
import { isOrnamentName } from "@/lib/ornaments/isOrnamentName";
import { readOrnament } from "@/lib/ornaments/readOrnament";

type ReadPart = NonNullable<TeePhotoReading["parts"]>[number];
const EDGES: Partial<Record<ReadPart["on"], PartEdge>> = { neckline: "neckline", armhole: "armhole", sleeve_hem: "sleeveHem", waist: "waist", hem: "hem" };
/** Parts that are nothing without fullness: read as having none, they get some. */
const GATHERED: ReadPart["name"][] = ["ruffle", "tier", "frill"], FLARED: ReadPart["name"][] = ["flounce", "peplum", "bell_cuff", "flutter_sleeve"];
/** Parts kept as what they were named (D-67): their numbers alone would name them otherwise. */
const KEPT: Partial<Record<ReadPart["name"], KeptLook>> = { frill: "frill", peter_pan_collar: "peterPanCollar", sailor_collar: "sailorCollar" };
/** A frill is narrow, whatever depth was read; a sailor collar reaches down the back. Our own numbers (cm). TODO(pattern-maker) */
const DEPTH_OF: Partial<Record<ReadPart["name"], (read: number) => number>> = { frill: (read) => Math.min(read, 5), sailor_collar: (read) => Math.max(read, 12) };

/**
 * The parts a photo reader named, as parts this garment can take (`partEdgesOf`), their words turned into cm and ratios by
 * `READ_PART_SIZES`; each further tier hangs from the one above. A tee has no waist seam: what is sewn there hangs from its hem.
 * What the garment has no edge for, and a second part on the same edge, are left out.
 */
export function readingToParts(parts: readonly ReadPart[], spec: GarmentSpec): AddedPart[] {
  const edges = partEdgesOf(spec), made: AddedPart[] = [];
  const id = (): AddedPartId => `part-${made.length + 1}`;
  const { depth, patch, gather, flare, tiers } = READ_PART_SIZES;
  for (const part of parts) {
    if (isOrnamentName(part.name)) {
      // D-73: an ornament once to its place (one binding to an edge, one row of knot buttons).
      const one = readOrnament(part, spec, id());
      if (one && !made.some((other) => other.kind === one.kind && other.kind !== "patch" && other.on === one.on)) made.push(one);
      continue;
    }
    if (part.on === "front" || part.on === "back") {
      if (part.name !== "patch" || spec.isDrawnOnly) continue;
      made.push({ id: id(), kind: "patch", source: "photo", on: part.on, at: { x: 0.5, y: 0.45 }, width: patch[part.depth], depth: patch[part.depth] });
      continue;
    }
    const seen = EDGES[part.on];
    if (!seen) continue;
    const on = seen === "waist" && !edges.includes("waist") ? "hem" : seen;
    if (part.name === "patch" || !edges.includes(on) || made.some((one) => one.on === on)) continue;
    const count = tiers[part.tiers];
    const isPlain = part.gather === "none" && part.flare === "none";
    const look = KEPT[part.name], read = depth[seen][part.depth];
    const shape: Omit<EdgePart, "id" | "on"> = {
      kind: "edge", source: "photo", depth: DEPTH_OF[part.name]?.(read) ?? read, ...(look && { look }),
      gather: gather[(isPlain && GATHERED.includes(part.name)) || (count > 1 && part.gather === "none" && part.flare === "none") ? "some" : part.gather],
      flare: flare[isPlain && FLARED.includes(part.name) ? "some" : part.flare],
    };
    let above: EdgePart["on"] = on;
    for (let k = 0; k < count && made.length < ADDED_PART_LIMITS.most; k++) {
      const next: EdgePart = heldPart({ id: id(), ...shape, on: above }, made);
      made.push(next);
      above = next.id;
    }
  }
  return made.slice(0, ADDED_PART_LIMITS.most);
}
