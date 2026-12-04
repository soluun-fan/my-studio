import { sizeGroup } from "@/lib/dress/measurements/sizeGroup";
import type { ChartMeasurements } from "@/types/dress";
import type { DressDesign, DressPiece, PatternCheckResult, PatternSegment } from "@/types/dressPattern";
import { armholeSpans } from "./armholeSpans";
import { fitSleeveHead } from "./fitSleeveHead";

/** ALD p.24/50 sleeve, D-20: head trueing to 20 mm ease; equal underarm seams.
 * VERIFY(ALD p.24): pitch interpretation and interpolation need a physical sample. */
export function draftSetInSleeve(back: DressPiece, front: DressPiece, m: ChartMeasurements, type: DressDesign["sleeve"]) {
  const b = armholeSpans(back), f = armholeSpans(front);
  const armhole = b.upper + b.lower + f.upper + f.lower;
  const group = sizeGroup(m.bust);
  const initialCrown = armhole / 3 - (group === "s6_8" || group === "s10_14" ? 5 : 3);
  const extra = group === "s22_26" ? 15 : group === "s16_20" ? 12.5 : 10;
  const head = fitSleeveHead(b, f, initialCrown, extra, m.topArm + 30);
  const crown = head.crown;
  const elbow = crown + m.napeToWaist - m.armscyeDepth;
  const hemY = type === "short" ? (crown + elbow) / 2 : type === "elbow" ? elbow : type === "three_quarter" ? (elbow + m.sleeveLength) / 2 : m.sleeveLength;
  const width = head.end.x - head.start.x;
  const bicepWidth = width;
  const wristWidth = m.wrist;
  const hemWidth = type === "short" ? bicepWidth * 0.85
    : type === "elbow" ? bicepWidth * 0.78
    : type === "three_quarter" ? (bicepWidth + wristWidth) / 2
    : wristWidth;
  const underarmCentreX = (head.start.x + head.end.x) / 2;
  const right = { x: underarmCentreX + hemWidth / 2, y: hemY }, left = { x: underarmCentreX - hemWidth / 2, y: hemY };
  const line = (to: typeof right, edge: PatternSegment["edge"], edgeId: string): PatternSegment => ({ kind: "line", to, edge, edgeId });
  const piece: DressPiece = {
    id: "sleeve", start: head.start, cutQty: 2, cutOnFold: false, darts: [], cutLine: [], hemAllowance: 25,
    outline: [...head.curves.map((s, i) => ({ ...s, edge: "armhole" as const, edgeId: i < 4 ? "sleeve.cap_back" : "sleeve.cap_front" })),
      line(right, "seam", "sleeve.front_underarm"), line(left, "hem", "sleeve.hem"), line(head.start, "seam", "sleeve.back_underarm")],
    grainline: { from: { x: 0, y: crown * 0.6 }, to: { x: 0, y: hemY - 30 } },
  };
  const checks: PatternCheckResult[] = [{ check: "bicep_ease", severity: "error", subject: "sleeve", passed: width >= m.topArm + 30, measured_mm: width - m.topArm }];
  return { piece, armhole, checks };
}
