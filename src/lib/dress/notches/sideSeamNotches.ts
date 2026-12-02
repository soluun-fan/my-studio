import { distanceToLevel } from "@/lib/dress/pattern/distanceToLevel";
import { edgeLength } from "@/lib/dress/pattern/edgeLength";
import { edgePolyline } from "@/lib/dress/pattern/edgePolyline";
import type { DressPiece, Notch } from "@/types/dressPattern";
import { notchOnEdge } from "./notchOnEdge";

/**
 * DECISION(D-18) TODO(pattern-maker): balance notches on the side seams (ALD p.35 "balance marks").
 * Bodice: one notch at half the side seam. Skirt: a hip notch at the back skirt's distance from the waist to
 * the hip level, placed at the same distance on the front, so the pair always matches (SPEC §8).
 */
export function sideSeamNotches(pieces: DressPiece[], waistToHip: number): Notch[] {
  const byId = (id: string) => pieces.find((piece) => piece.id === id);
  const notches: Notch[] = [];

  const bodiceBack = byId("bodice_back");
  const bodiceFront = byId("bodice_front");
  if (bodiceBack && bodiceFront) {
    const half = edgeLength(bodiceBack, "bodice_back.side") / 2;
    notches.push(notchOnEdge(bodiceBack, "bodice_back.side", "bodice_front.side", half));
    notches.push(notchOnEdge(bodiceFront, "bodice_front.side", "bodice_back.side", half));
  }

  const skirtBack = byId("skirt_back");
  const skirtFront = byId("skirt_front");
  if (skirtBack && skirtFront) {
    const { points } = edgePolyline(skirtBack, "skirt_back.side");
    const hip = distanceToLevel(points, points[0].y + waistToHip);
    notches.push(notchOnEdge(skirtBack, "skirt_back.side", "skirt_front.side", hip));
    notches.push(notchOnEdge(skirtFront, "skirt_front.side", "skirt_back.side", hip));
  }
  return notches;
}
