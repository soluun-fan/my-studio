import type { DraftedBlock } from "@/types/dress";
import type { Point } from "@/types/pattern";

/** Margin around the draft, in mm. */
const MARGIN_MM = 20;
/** Test square side (SPEC §4.7) and the strip under the draft that holds it, in mm. */
const TEST_SQUARE_MM = 100;
const STRIP_MM = TEST_SQUARE_MM + 30;

/** The true-scale sheet: viewBox in mm around every finite point, with a test-square strip below. */
export function blockSheetLayout(block: DraftedBlock): {
  viewBox: string;
  origin: Point;
  width_mm: number;
  height_mm: number;
  testSquare: { at: Point; size: number };
} {
  const finite = Object.values(block.points).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const minX = Math.min(...finite.map((p) => p.x)) - MARGIN_MM;
  const minY = Math.min(...finite.map((p) => p.y)) - MARGIN_MM;
  const maxX = Math.max(...finite.map((p) => p.x)) + MARGIN_MM;
  const draftBottom = Math.max(...finite.map((p) => p.y)) + MARGIN_MM;
  const width = maxX - minX;
  const height = draftBottom + STRIP_MM - minY;

  return {
    viewBox: `${minX} ${minY} ${width} ${height}`,
    origin: { x: minX, y: minY },
    width_mm: width,
    height_mm: height,
    testSquare: { at: { x: minX + MARGIN_MM, y: draftBottom }, size: TEST_SQUARE_MM },
  };
}
