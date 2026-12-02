import { armholeCornerGuide } from "@/lib/dress/blocks/shared/armholeCornerGuide";
import { cm } from "@/lib/dress/geometry/cm";
import type { DraftPoints, SizeGroup } from "@/types/dress";

/** ALD p.18: distance (cm) of the armhole from corners 12 and 18, on the 45° bisector. */
const CORNER_GUIDE_CM: Record<SizeGroup, { from12: number; from18: number }> = {
  s6_8: { from12: 2.25, from18: 2.0 },
  s10_14: { from12: 2.5, from18: 2.25 },
  s16_20: { from12: 3.0, from18: 2.75 },
  s22_26: { from12: 3.5, from18: 3.25 },
};

/** ALD p.18 armhole corner guides at 12 (back) and 18 (front). */
export function easyBodiceGuides(group: SizeGroup, points: DraftPoints): DraftPoints {
  const guide = CORNER_GUIDE_CM[group];
  return {
    guide12: armholeCornerGuide(points["12"], cm(guide.from12), 1),
    guide18: armholeCornerGuide(points["18"], cm(guide.from18), -1),
  };
}
