import { cm } from "@/lib/dress/geometry/cm";
import { midpoint } from "@/lib/dress/geometry/midpoint";
import { pointOnLevel } from "@/lib/dress/geometry/pointOnLevel";
import type { BodiceBlockInput, DraftPoints } from "@/types/dress";

/** ALD p.18 easy fitting bodice block, back points 9–14. The easy block has no back shoulder dart. */
export function easyBodiceBack(m: BodiceBlockInput, frame: DraftPoints): DraftPoints {
  const { "1": p1, "2": p2 } = frame;

  // VERIFY(ALD p.18): 0→9 is not listed as a difference, so it stays neck/5 − 0.2 as on p.16.
  const p9 = { x: m.neck / 5 - cm(0.2), y: 0 };
  const p10 = { x: 0, y: p1.y + m.armscyeDepth / 5 - cm(1) }; // 1→10
  const p11 = pointOnLevel(p9, p10.y, m.shoulder + cm(1), 1); // 9→11: shoulder + 0.5 ease + 0.5 extra
  const p12 = { x: m.backWidth / 2 + cm(1), y: p2.y }; // 2→12
  const p13 = { x: p12.x, y: p10.y }; // VERIFY(ALD p.18): 13 sits on the guide line from 10, as 15 on p.16
  const p14 = midpoint(p12, p13); // back pitch

  return { "9": p9, "10": p10, "11": p11, "12": p12, "13": p13, "14": p14 };
}
