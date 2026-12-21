import type { Closure, Collar } from "@/types/collar";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import { collarRound } from "./collarRound";
import { placketStrips } from "./placketStrips";
import { zipTapes } from "./zipTapes";

/**
 * A collared tee's neck (D-49 to D-53): the two placket strips (or a quarter zip's tapes) in the front's opening and the collar,
 * `length` long (m), round the neckline (`collarRound`).
 */
export function collarNeck(pieces: GarmentPiece[], length: number, collar: Exclude<Collar, "hood">, closure?: Closure): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const front = pieces.find(({ key }) => key === "front")!;
  const placket = closure === "zip" ? zipTapes(front) : placketStrips(front);
  const neck = collarRound([...pieces, ...placket.pieces], length, collar);
  return { pieces: [...placket.pieces, ...neck.pieces], seams: [...placket.seams, ...neck.seams] };
}
