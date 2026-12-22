import type { AddedPartId, PartEdge } from "@/types/addedPart";
import { stableJson } from "@/lib/format/stableJson";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec } from "@/types/pattern";
import type { EdgeRing, GhostSheet, ShownPiece } from "@/types/shaping";
import { clothReach } from "./clothReach";
import type { EdgeRings } from "./edgeRings";
import { hangRows } from "./hangRows";
import { partsInPlace } from "./partsInPlace";
import { patchSheet } from "./patchSheet";

const same = (a: unknown, b: unknown) => stableJson(a) === stableJson(b);
const isPart = (id: string) => id.startsWith("part-"), isSleeve = (id: string) => id === "sleeve" || id === "cuff";

export type ShapeGhosts = {
  /** Where every edge will run, for the grips: a part's free edge under its id. */ rings: EdgeRings;
  /** What to draw over the cloth, by what it previews. */ sheets: { key: string; id: "length" | "sleeve" | AddedPartId; sheet: GhostSheet }[];
};

/**
 * What the garment on screen (`shown`, its `edges`) still lacks of the garment as designed (`now`): a longer or shorter hem or
 * sleeve, and every part not sewn on yet or reshaped since, each previewed where it will hang, tier under tier. Nothing is
 * simulated, so it follows the finger; once the cloth has caught up there is nothing left to preview.
 */
export function shapeGhosts(now: GarmentSpec, shown: GarmentSpec, pieces: ShownPiece[], edges: EdgeRings): ShapeGhosts {
  const own = pieces.filter(({ pieceId }) => !isPart(pieceId)), trunk = own.filter(({ pieceId }) => !isSleeve(pieceId));
  const rings: EdgeRings = { ...edges }, sheets: ShapeGhosts["sheets"] = [];
  const reachOf = (edge: "body" | "all" | "sleeve", ring: EdgeRing) => (edge === "sleeve" ? null : clothReach(edge === "all" ? own : trunk, ring.centre));
  const hang = (id: "length" | "sleeve" | AddedPartId, from: EdgeRing[], cut: { depth: number; gather: number; flare: number }, over: "body" | "all" | "sleeve") => from.map((ring, side): EdgeRing => {
    const sheet = hangRows(ring, { ...cut, depth: cut.depth / 100 }, reachOf(over, ring)), points = sheet.rows[sheet.rows.length - 1];
    sheets.push({ key: `${id}-${side}`, id, sheet });
    return { points, centre: ring.centre.map((value, axis) => value + (ring.hangs[axis] * cut.depth) / 100) as EdgeRing["centre"], hangs: ring.hangs };
  });

  const moved = new Set<string>();
  if (garmentKind(now) === garmentKind(shown)) {
    for (const [key, edge] of [["length", "hem"], ["sleeve", "sleeveHem"]] as const) {
      const depth = now.measurements[key] - shown.measurements[key], from = rings[edge];
      if (depth === 0 || !from) continue;
      rings[edge] = hang(key, from, { depth, gather: 1, flare: 1 }, key === "sleeve" ? "sleeve" : "body");
      moved.add(edge);
    }
  }
  const overAll = new Set<string>(["neckline"]), alongArm = new Set<string>(["sleeveHem", "armhole"]);
  for (const part of partsInPlace(now)) {
    const isSewn = same(part, shown.addedParts?.find(({ id }) => id === part.id)) && pieces.some(({ pieceId }) => (pieceId as string) === part.id);
    if (part.kind === "patch") {
      const sheet = isSewn ? null : patchSheet(part, own);
      if (sheet) sheets.push({ key: part.id, id: part.id, sheet });
      continue;
    }
    // A binding or knot buttons (D-73) change no edge's place: nothing to preview.
    if (part.kind !== "edge") continue;
    if (overAll.has(part.on)) overAll.add(part.id);
    if (alongArm.has(part.on)) alongArm.add(part.id);
    if (isSewn && !moved.has(part.on)) continue;
    moved.add(part.id);
    rings[part.id] = hang(part.id, rings[part.on as PartEdge | AddedPartId] ?? [], part, alongArm.has(part.id) ? "sleeve" : overAll.has(part.id) ? "all" : "body");
  }
  return { rings, sheets };
}
