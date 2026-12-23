import type { PieceDraft, Point } from "@/types/pattern";

/** Half a button mark's arm (cm). */
const ARM_CM = 0.6;

/** Each button's place marked on the piece as a small cross, as a pattern maker marks it. */
export function vestButtonMarks(buttons: readonly Point[]): NonNullable<PieceDraft["guides"]> {
  return buttons.flatMap(({ x, y }) => [
    { from: { x: x - ARM_CM, y }, to: { x: x + ARM_CM, y } },
    { from: { x, y: y - ARM_CM }, to: { x, y: y + ARM_CM } },
  ]);
}
