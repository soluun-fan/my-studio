import { cm } from "@/lib/dress/geometry/cm";
import { sizeStepExtra } from "@/lib/dress/measurements/sizeStepExtra";
import type { BodiceBlockInput, DraftPoints } from "@/types/dress";

type FrameEase = {
  /** Added to armscyeDepth for 1→2 (cm): close 0.5 (ALD p.16), easy 2.5 (ALD p.18). */
  scyeDepthCm: number;
  /** Added to bust/2 for 2→3 (cm): close 5 (ALD p.16), easy 7 (ALD p.18). */
  halfWidthCm: number;
};

/** ALD p.16/p.18 bodice frame, points 0–8 (mm, x towards CF, y down). */
export function bodiceFrame(m: BodiceBlockInput, ease: FrameEase): DraftPoints {
  const p0 = { x: 0, y: 0 }; // step 0: origin, CB line down
  const p1 = { x: 0, y: cm(1.5) }; // 0→1: nape
  const p2 = { x: 0, y: p1.y + m.armscyeDepth + cm(ease.scyeDepthCm) }; // 1→2: scye line
  const p3 = { x: m.bust / 2 + cm(ease.halfWidthCm), y: p2.y }; // 2→3: CF line
  // 3→4: up by 0→2, plus the size-step extra above size 14 (measurements.md §4).
  // VERIFY(ALD p.18): the easy block uses the same 3→4 rule ("same frame logic").
  const p4 = { x: p3.x, y: p3.y - (p2.y - p0.y) - sizeStepExtra(m.bust) };
  const p5 = { x: 0, y: p1.y + m.napeToWaist }; // 1→5: waist line
  const p6 = { x: p3.x, y: p5.y };
  // 5→7: hip line. TODO(pattern-maker): ALD p.16 says this gives hips/2 + 2.5 ease, "check this".
  const p7 = { x: 0, y: p5.y + m.waistToHip };
  const p8 = { x: p3.x, y: p7.y };

  return { "0": p0, "1": p1, "2": p2, "3": p3, "4": p4, "5": p5, "6": p6, "7": p7, "8": p8 };
}
