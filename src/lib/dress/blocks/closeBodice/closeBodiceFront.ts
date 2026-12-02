import { cm } from "@/lib/dress/geometry/cm";
import { distance } from "@/lib/dress/geometry/distance";
import { midpoint } from "@/lib/dress/geometry/midpoint";
import { pointOnLevel } from "@/lib/dress/geometry/pointOnLevel";
import { equalLegDartPoint } from "@/lib/dress/blocks/shared/equalLegDartPoint";
import type { BodiceBlockInput, Dart, DraftPoints } from "@/types/dress";

/** ALD p.16 close fitting bodice block, front points 20–34 and the bust dart. Needs the frame and back points. */
export function closeBodiceFront(m: BodiceBlockInput, earlier: DraftPoints): { points: DraftPoints; dart: Dart } {
  const { "3": p3, "4": p4, "5": p5, "7": p7, "11": p11, "14": p14 } = earlier;

  const p20 = { x: p4.x - (m.neck / 5 - cm(0.7)), y: p4.y }; // 4→20: front neck point
  const p21 = { x: p4.x, y: p4.y + m.neck / 5 - cm(0.2) }; // 4→21: front neck depth
  const p22 = { x: p3.x - (m.chest / 2 + m.dart / 2), y: p3.y }; // 3→22
  const p23 = { x: p3.x - (p3.x - p22.x) / 2, y: p3.y }; // 3→23: front dart line
  const p24 = { x: p23.x, y: p5.y };
  const p25 = { x: p23.x, y: p7.y };
  const p26 = { x: p23.x, y: p23.y + cm(2.5) }; // bust point

  const p27 = equalLegDartPoint(p20, p26, m.dart); // 20→27 = dart, line 26→27

  // 11→28 1.5 down, squared out ~10 to 29. VERIFY(ALD p.16): the guide 28→29 is horizontal.
  const p28 = { x: p11.x, y: p11.y + cm(1.5) };
  const p29 = { x: p28.x + cm(10), y: p28.y };
  const p30 = pointOnLevel(p27, p28.y, m.shoulder, -1); // 27→30: front shoulder point

  const p31 = { x: p22.x, y: p22.y - distance(p3, p21) / 3 }; // 22→31: front pitch
  const p32 = midpoint(p14, p22); // side seam
  const p33 = { x: p32.x, y: p5.y };
  const p34 = { x: p32.x, y: p7.y };

  return {
    points: {
      "20": p20, "21": p21, "22": p22, "23": p23, "24": p24, "25": p25, "26": p26, "27": p27,
      "28": p28, "29": p29, "30": p30, "31": p31, "32": p32, "33": p33, "34": p34,
    },
    dart: { id: "bust", apex: p26, legA: p20, legB: p27 },
  };
}
