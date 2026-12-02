import { cm } from "@/lib/dress/geometry/cm";
import { distance } from "@/lib/dress/geometry/distance";
import { midpoint } from "@/lib/dress/geometry/midpoint";
import { pointOnLevel } from "@/lib/dress/geometry/pointOnLevel";
import { rotateAbout } from "@/lib/dress/geometry/rotateAbout";
import type { BodiceBlockInput, Dart, DraftPoints } from "@/types/dress";

/** ALD p.16 close fitting bodice block, back points 9–19 and the back shoulder dart. */
export function closeBodiceBack(m: BodiceBlockInput, frame: DraftPoints): { points: DraftPoints; dart: Dart } {
  const { "1": p1, "2": p2, "5": p5, "7": p7 } = frame;

  const p9 = { x: m.neck / 5 - cm(0.2), y: 0 }; // 0→9
  const p10 = { x: 0, y: p1.y + m.armscyeDepth / 5 - cm(0.7) }; // 1→10: shoulder-slope guide level
  const p11 = pointOnLevel(p9, p10.y, m.shoulder + cm(1), 1); // 9→11: back shoulder point
  const p12 = midpoint(p9, p11);

  // 12→13: 5 long, sloping 1 towards CB. VERIFY(ALD p.16): read as 1 cm sideways over the 5 cm line.
  const p13 = { x: p12.x - cm(1), y: p12.y + Math.sqrt(cm(5) ** 2 - cm(1) ** 2) };
  // Dart 1 wide, centred on 12→13, legs equal: both legs are 13→12 turned by half the dart angle.
  // VERIFY(ALD p.16): the leg ends sit a fraction of a mm off the straight 9→11 line.
  const halfAngle = Math.asin(cm(0.5) / distance(p12, p13));
  const legs = [rotateAbout(p12, p13, halfAngle), rotateAbout(p12, p13, -halfAngle)];
  legs.sort((a, b) => distance(p9, a) - distance(p9, b));

  const p14 = { x: m.backWidth / 2 + cm(0.5), y: p2.y }; // 2→14
  const p15 = { x: p14.x, y: p10.y }; // VERIFY(ALD p.16): 15 sits on the guide line from 10
  const p16 = midpoint(p14, p15); // back pitch
  const p17 = midpoint(p2, p14); // back dart line
  const p18 = { x: p17.x, y: p5.y };
  const p19 = { x: p17.x, y: p7.y };

  return {
    points: {
      "9": p9, "10": p10, "11": p11, "12": p12, "13": p13, "14": p14,
      "15": p15, "16": p16, "17": p17, "18": p18, "19": p19,
    },
    dart: { id: "back_shoulder", apex: p13, legA: legs[0], legB: legs[1] },
  };
}
