import { armholeCornerGuide } from "@/lib/dress/blocks/shared/armholeCornerGuide";
import { cm } from "@/lib/dress/geometry/cm";
import type { DraftPoints, SizeGroup } from "@/types/dress";

/** ALD p.16: distance (cm) of the armhole from corners 14 and 22, on the 45° bisector. */
const CORNER_GUIDE_CM: Record<SizeGroup, { from14: number; from22: number }> = {
  s6_8: { from14: 2.25, from22: 1.75 },
  s10_14: { from14: 2.5, from22: 2.0 },
  s16_20: { from14: 3.0, from22: 2.5 },
  s22_26: { from14: 3.5, from22: 3.0 },
};

/** ALD p.16 armhole corner guides at 14 (back) and 22 (front). */
export function closeBodiceGuides(group: SizeGroup, points: DraftPoints): DraftPoints {
  const guide = CORNER_GUIDE_CM[group];
  return {
    guide14: armholeCornerGuide(points["14"], cm(guide.from14), 1),
    guide22: armholeCornerGuide(points["22"], cm(guide.from22), -1),
  };
}
