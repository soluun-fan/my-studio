import type { DrapedPart } from "@/types/drape";
import type { EaseRow } from "@/types/fit";
import type { MannequinMesh } from "@/types/mannequin";
import { bodyGirthAt } from "./bodyGirthAt";
import { garmentGirthAt } from "./garmentGirthAt";

const cm = (metres: number) => Math.round(metres * 1000) / 10;

/**
 * The ease table (plan H3): at the avatar's bust, waist and hip, a tape round the body and one round the draped garment, and the
 * ease (garment − body, cm, to a millimetre). Levels the garment does not reach are left out.
 */
export function easeTable(parts: DrapedPart[], mannequin: MannequinMesh): EaseRow[] {
  const { bustY, waistY, hipY } = mannequin.landmarks;
  return ([["bust", bustY], ["waist", waistY], ["hip", hipY]] as const).flatMap(([level, y]) => {
    const garment = garmentGirthAt(parts, y)?.girth ?? 0;
    if (garment === 0) return [];
    const body = bodyGirthAt(mannequin, y)?.girth ?? 0;
    return [{ level, y, bodyCm: cm(body), garmentCm: cm(garment), easeCm: cm(garment - body) }];
  });
}
