import { NECKBAND_FINISHED_CM, VIEWER } from "@/lib/constants";
import { COLLAR_CM } from "@/lib/pattern/collarSizes";
import type { Closure, Collar } from "@/types/collar";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import { collarPieces } from "./collarPieces";
import { placketStrips } from "./placketStrips";
import { zipTapes } from "./zipTapes";

/** Bends this many times stiffer than the fabric: a folded rib polo collar holds its roll, an interfaced stand stands. TODO(pattern-maker). */
const STIFFER: Record<Exclude<Collar, "hood">, number> = { polo: 2, mandarin: 4, shirt: 4, henley: 1 };

/**
 * A collared tee's neck (D-49 to D-53): the two placket strips (or a quarter zip's tapes) in the front's opening and the collar, `length` long (m), round the
 * neckline from the under strip's top at centre front, over the body's left and the back, to the over strip's.
 */
export function collarNeck(pieces: GarmentPiece[], length: number, collar: Exclude<Collar, "hood">, closure?: Closure): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const front = pieces.find(({ key }) => key === "front")!;
  const placket = closure === "zip" ? zipTapes(front) : placketStrips(front);
  const shape = {
    polo: { length, stand: COLLAR_CM.poloFall / 100, fall: COLLAR_CM.poloFall / 100, strengthen: STIFFER.polo, standId: "collar" as const },
    mandarin: { length, stand: COLLAR_CM.mandarinStand / 100, strengthen: STIFFER.mandarin, standId: "collar" as const },
    shirt: { length, stand: COLLAR_CM.shirtStand / 100, fall: COLLAR_CM.shirtCollar / 100, strengthen: STIFFER.shirt, isSeamed: true, standId: "collarStand" as const },
    henley: { length, stand: NECKBAND_FINISHED_CM / 100, strengthen: STIFFER.henley, standId: "neckband" as const },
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
