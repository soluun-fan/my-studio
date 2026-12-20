import { VIEWER } from "@/lib/constants";
import { POLO_CM } from "@/lib/pattern/poloSizes";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import { placketStrips } from "./placketStrips";
import { poloCollarPieces } from "./poloCollarPieces";

/**
 * A polo's neck (D-49): the two placket strips in the front's opening and the collar, `length` long (m), round the neckline
 * from the under strip's top at centre front, over the body's left and the back, to the over strip's.
 */
export function poloNeck(pieces: GarmentPiece[], length: number): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const front = pieces.find(({ key }) => key === "front")!;
  const placket = placketStrips(front);
  const fall = POLO_CM.collarFall / 100;
  const collar = poloCollarPieces([...pieces, ...placket.pieces], [
    { piece: "placketUnder", edge: "topOut", isAgainst: false },
    { piece: "front", edge: "neckLeft", isAgainst: false },
    { piece: "back", edge: "neckLeft", isAgainst: true },
    { piece: "back", edge: "neckRight", isAgainst: false },
    { piece: "front", edge: "neckRight", isAgainst: true },
    { piece: "placketOver", edge: "topOut", isAgainst: false },
  ], length, fall, fall, VIEWER.neckY);
  return { pieces: [...placket.pieces, ...collar.pieces], seams: [...placket.seams, ...collar.seams] };
}
