import { equalLegDartPoint } from "@/lib/dress/blocks/shared/equalLegDartPoint";
import { cm } from "@/lib/dress/geometry/cm";
import { distance } from "@/lib/dress/geometry/distance";
import { midpoint } from "@/lib/dress/geometry/midpoint";
import { pointOnLevel } from "@/lib/dress/geometry/pointOnLevel";
import type { BodiceBlockInput, Dart, DraftPoints } from "@/types/dress";

/** ALD p.18 easy fitting bodice block, front points 15–26 and the (half-width) bust dart. */
export function easyBodiceFront(m: BodiceBlockInput, earlier: DraftPoints): { points: DraftPoints; dart: Dart } {
  const { "3": p3, "4": p4, "5": p5, "7": p7, "11": p11, "12": p12 } = earlier;
  const dartOpening = m.dart / 2; // 15→17: half the standard dart

  const p15 = { x: p4.x - (m.neck / 5 - cm(0.7)), y: p4.y }; // 4→15: front neck point
  const p16 = { x: p4.x, y: p4.y + m.neck / 5 - cm(0.2) }; // 4→16: front neck depth
  const p18 = { x: p3.x - (m.chest / 2 + cm(1) + dartOpening / 2), y: p3.y }; // 3→18
  const p19 = { x: p18.x, y: p18.y - (distance(p3, p16) / 2 - cm(2)) }; // 18→19: front pitch
  // 3→20 = (3→18)/2. VERIFY(ALD p.18): the bust point sits on the scye line.
  const p20 = { x: p3.x - (p3.x - p18.x) / 2, y: p3.y };
  const p17 = equalLegDartPoint(p15, p20, dartOpening); // dart 15–20–17

  // 11→21 1.5 down, squared out 15 to 22. VERIFY(ALD p.18): the guide 21→22 is horizontal.
  const p21 = { x: p11.x, y: p11.y + cm(1.5) };
  const p22 = { x: p21.x + cm(15), y: p21.y };
  const p23 = pointOnLevel(p17, p21.y, m.shoulder + cm(0.5), -1); // 17→23: front shoulder point

  const p24 = midpoint(p12, p18); // 18→24 = (12→18)/2: side seam
  const p25 = { x: p24.x, y: p5.y };
  const p26 = { x: p24.x, y: p7.y };

  return {
    points: {
      "15": p15, "16": p16, "17": p17, "18": p18, "19": p19, "20": p20,
      "21": p21, "22": p22, "23": p23, "24": p24, "25": p25, "26": p26,
    },
    dart: { id: "bust", apex: p20, legA: p15, legB: p17 },
  };
}
