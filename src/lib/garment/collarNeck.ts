import { VIEWER } from "@/lib/constants";
import { COLLAR_CM } from "@/lib/pattern/collarSizes";
import type { Collar } from "@/types/collar";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import { collarPieces } from "./collarPieces";
import { placketStrips } from "./placketStrips";

/** Bends this many times stiffer than the fabric: a folded rib polo collar holds its roll, an interfaced stand stands. TODO(pattern-maker). */
const STIFFER: Record<Collar, number> = { polo: 2, mandarin: 4, shirt: 4 };

/**
 * A collared tee's neck (D-49, D-50, D-51): the two placket strips in the front's opening and the collar, `length` long (m), round the
 * neckline from the under strip's top at centre front, over the body's left and the back, to the over strip's.
 */
export function collarNeck(pieces: GarmentPiece[], length: number, collar: Collar): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const front = pieces.find(({ key }) => key === "front")!;
  const placket = placketStrips(front);
  const shape = {
    polo: { length, stand: COLLAR_CM.poloFall / 100, fall: COLLAR_CM.poloFall / 100, strengthen: STIFFER.polo },
    mandarin: { length, stand: COLLAR_CM.mandarinStand / 100, strengthen: STIFFER.mandarin },
    shirt: { length, stand: COLLAR_CM.shirtStand / 100, fall: COLLAR_CM.shirtCollar / 100, strengthen: STIFFER.shirt, isSeamed: true },
  }[collar];
  const neck = collarPieces([...pieces, ...placket.pieces], [
    { piece: "placketUnder", edge: "topOut", isAgainst: false },
    { piece: "front", edge: "neckLeft", isAgainst: false },
    { piece: "back", edge: "neckLeft", isAgainst: true },
    { piece: "back", edge: "neckRight", isAgainst: false },
    { piece: "front", edge: "neckRight", isAgainst: true },
    { piece: "placketOver", edge: "topOut", isAgainst: false },
  ], shape, VIEWER.neckY);
  return { pieces: [...placket.pieces, ...neck.pieces], seams: [...placket.seams, ...neck.seams] };
}
