import type { BeltType } from "@/types/belt";
import type { FabricId } from "@/types/fabric";
import type { FreePiece, FreePieceId } from "@/types/freePiece";
import type { PieceContact } from "@/types/layers";
import type { GarmentSpec, Point } from "@/types/pattern";
import type { Seam } from "@/types/sewing";
import { BELT_TYPES } from "./beltTypes";

/** Most drawn pieces a garment may have, as `freePiecesSchema` allows. */
const MOST_PIECES = 24;

/** A belt added: the spec with its strap, and what lives beside the spec for it (its contact settings and its own fabric). */
export type AddedBelt = { spec: GarmentSpec; piece: FreePieceId; contact: PieceContact; fabric: FabricId | null; hex?: string };

/**
 * A belt added ready-made (owner, 2026-12-17): a strap of its type's width, as long as the waist plus its ease, drawn at `at` on the
 * sheet, put round the waist (C6 point `trunk.front.waist`) one layer out from the garment (D3) and closed into a ring (its two
 * ends sewn, C1), dressed last, over the finished garment (as CLO puts a belt on), so it rests at the waist, the body's narrowest, as a fastened belt does. As stiff and thick as its type (D2
 * Strengthen, D3 thickness); an elastic belt is cut shorter across its grain (D6), so it sits snug. Undefined when no piece is left.
 */
export function withBelt(spec: GarmentSpec, type: BeltType, at: Point, name: string): AddedBelt | undefined {
  const making = BELT_TYPES[type], drawn = spec.freePieces ?? [];
  if (drawn.length >= MOST_PIECES) return undefined;
  const id: FreePieceId = `free-${Math.max(0, ...drawn.map((one) => Number(one.id.slice("free-".length)))) + 1}`;
  const length = spec.measurements.waist + making.easeCm, width = making.widthCm;
  const line = (x: number, y: number) => ({ kind: "line" as const, to: { x: at.x + x, y: at.y + y } });
  // s1 top, s2 right end (down), s3 bottom, s4 left end (up).
  const strap: FreePiece = { id, name, cut: "single", grainAngle: 0, allowance: 0, dressedLast: true, start: at, outline: [line(length, 0), line(length, width), line(0, width), line(0, 0)] };
  const added = spec.seams?.added ?? [];
  let n = 1;
  while (added.some((seam) => seam.id === `user-${n}`)) n++;
  // The right end (top to bottom) meets the left end walked the same way down: a flat ring, not a twisted one.
  const ring: Seam = {
    id: `user-${n}`, from: "user",
    a: [{ piece: id, from: { segment: 1, at: 0 }, to: { segment: 1, at: 1 } }],
    b: [{ piece: id, from: { segment: 3, at: 1 }, to: { segment: 3, at: 0 }, isBackwards: true }],
  };
  const contact: PieceContact = { layer: 1, strengthen: making.strengthen, thicknessMm: making.thicknessMm, ...(making.stretched ? { weftPct: making.stretched * 100 } : {}), ...(making.grips ? { grip: true as const } : {}) };
  return {
    spec: { ...spec, freePieces: [...drawn, strap], arrangement: { ...spec.arrangement, [id]: "trunk.front.waist" }, seams: { added: [...added, ring], removed: spec.seams?.removed ?? [] } },
    piece: id, contact, fabric: making.fabric, hex: making.hex,
  };
}
