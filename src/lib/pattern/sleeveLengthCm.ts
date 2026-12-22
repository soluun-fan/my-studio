import type { FigureLadder } from "@/lib/mannequin/figureLadder";

/**
 * A sleeve seen reaching the wrist (`sleeveAt` 2) is 50 cm, never shorter than the arm to the wrist. Owner, 2026-12-22: 50, not the
 * long-sleeve tee's 58 cm (which may go on over the hand): on the studio's renders, sleeves of 48 to 56 cm all reach the wrist, and
 * 58 read them 2 to 10 cm long.
 */
const LONG_SLEEVE_CM = 50;
const AT_WRIST = 1.95;

/**
 * The sleeve length (cm) that ends a sleeve where the photo shows it on this figure's arm: `sleeveAt` 0 at the shoulder,
 * 1 at the elbow, 2 at the wrist, measured along the arm from the shoulder joint, which sits under the shoulder point the
 * sleeve is measured from. Checked on the studio's tee renders (2026-12-11): a 22 cm sleeve reads as 24–25 cm, as the line from
 * the shoulder joint runs along the inside of the sleeve, where its hem hangs lower.
 */
export function sleeveLengthCm(sleeveAt: number, { arm }: FigureLadder): number {
  const along = Math.min(2, Math.max(0, sleeveAt));
  if (along >= AT_WRIST) return Math.max(LONG_SLEEVE_CM, (arm.upper + arm.fore) * 100);
  return (along <= 1 ? along * arm.upper : arm.upper + (along - 1) * arm.fore) * 100;
}
