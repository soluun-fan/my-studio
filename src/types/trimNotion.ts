/**
 * One added trim as a seamstress needs it (D-64): a strap, elastic or fabric belt, or a tie, with its finished size (cm) and the
 * allowance its piece is cut with; or a zip with its length. `isBought`: not cut from the garment fabric (leather, webbing, elastic).
 */
export type TrimNotion =
  | { kind: "strap" | "elastic" | "fabricBelt" | "tie"; name: string; widthCm: number; lengthCm: number; allowanceCm: number; isBought: boolean }
  | { kind: "zipper"; lengthCm: number };
