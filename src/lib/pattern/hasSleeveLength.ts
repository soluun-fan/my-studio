import type { GarmentKind } from "@/types/pattern";
import { KIND_MEASURE_QUESTIONS } from "./kindMeasureQuestions";

/**
 * Whether a garment's draft takes a sleeve length (a tee, a deel, a jacket). The others (a хантааз, a skirt, trousers, a dress,
 * whose sleeves are a style, D-81) never put one in their pattern, link or measurements (D-105).
 */
export function hasSleeveLength(kind: GarmentKind): boolean {
  return KIND_MEASURE_QUESTIONS[kind].garment.includes("sleeve");
}
