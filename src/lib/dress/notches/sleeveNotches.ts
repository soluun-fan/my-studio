import { armholeSpans } from "@/lib/dress/modules/sleeve/armholeSpans";
import type { DressPiece, Notch } from "@/types/dressPattern";
import { notchOnEdge } from "./notchOnEdge";

/** ALD p.24 balance marks; D-20 allocates 12/8 mm cap ease above back/front pitch. */
export function sleeveNotches(sleeve: DressPiece, back: DressPiece, front: DressPiece): Notch[] {
  return [back, front].flatMap((piece) => {
    const isBack = piece.id === "bodice_back";
    const edge = `sleeve.cap_${isBack ? "back" : "front"}`;
    const partner = `${piece.id}.armhole`;
    const ease = isBack ? 12 : 8;
    const distance = armholeSpans(piece).upper;
    const count = isBack ? 2 as const : 1 as const;
    return [
      { ...notchOnEdge(sleeve, edge, partner, distance + ease), intendedEase_mm: ease, count },
      { ...notchOnEdge(piece, partner, edge, distance), intendedEase_mm: -ease, count },
    ];
  });
}
