import type { JacketBlock } from "@/types/jacket";
import type { GarmentSpec } from "@/types/pattern";
import { aldChartFor } from "./aldChartFor";
import { RIB_CUFF } from "./ribCuff";
import { chartShoulderWidth } from "./chartShoulderWidth";

/**
 * ALD p.142's two fittings: the flat jacket block, and in the book's brackets the roomier overgarment block. A slim or regular
 * jacket is the jacket block (the book has no closer one), an oversized one the overgarment.
 */
const FITTINGS = {
  jacket: { chest: 4.5, armscye: 4, neck: 0.4, backWidth: 2.5, frontIn: 0.75 },
  overgarment: { chest: 7, armscye: 6, neck: 0.7, backWidth: 4.5, frontIn: 1 },
};
/** A jacket keeps at least this much (cm) of side seam under its armhole. */
const LEAST_SIDE_CM = 12;

/** How far (cm) a measured shoulder width may move the shoulder point either way: further and the armscye folds back on itself. */
const MOST_SHOULDER_SHIFT_CM = 2.5;

/**
 * The хантааз's measured shoulder width across the back (D-106) moves the block's shoulder point 15 out or in by half its
 * difference from the chart's width at this bust (`chartShoulderWidth`), so a chart-sized shoulder draws the book's block; none
 * measured, none moved, and every other garment drafts as before. VERIFY(pattern-maker): moving 15 alone, the back width (13) kept.
 */
const shoulderShift = (m: GarmentSpec["measurements"]) =>
  m.shoulder === undefined ? 0 : Math.max(-MOST_SHOULDER_SHIFT_CM, Math.min(MOST_SHOULDER_SHIFT_CM, (m.shoulder - chartShoulderWidth(m.chest)) / 2));

/**
 * The flat overgarment block's points (ALD p.142, `docs/drafting/flat-woven-blocks.md`), cm, book numbers kept: x from the
 * centre line, y down from point 0. Bust, length and sleeve are the wearer's; the rest is read off the p.13 chart (`aldChartFor`).
 * The finished length is the Size tab's, from the neck point (11, level with 0), in place of the book's hip line (0–2); a rib band at
 * the hem is part of it, so the body stops short by its depth (as ALD p.154 ref. 3 shortens a track top).
 * TODO(pattern-maker): the block's hem is as wide as its chest; a hip far wider than the bust needs its side seam flared.
 */
export function calcJacketBlock({ measurements: m, style }: GarmentSpec): JacketBlock {
  const add = FITTINGS[style.fit === "oversized" ? "overgarment" : "jacket"], chart = aldChartFor(m.chest);
  const waistY = chart.napeToWaist + 3; // ALD p.142: 0–1 = nape to waist + 3
  const side = m.chest / 4 + add.chest; // 0–3 = bust/4 + 4.5 (7), down to 4 and 5
  const p6 = { x: 0, y: 2 }; // 0–6 = 2
  const depth = chart.armscyeDepth + add.armscye; // 6–7 = armscye depth + 4 (6), across to 8
  const p8 = { x: side, y: p6.y + depth };
  const nine = depth / 2, ten = nine / 4 - 0.25; // 6–9 = (6–7)/2, 6–10 = (6–9)/4 − 0.25
  const p11 = { x: chart.neck / 5 + add.neck, y: 0 }; // 0–11 = neck/5 + 0.4 (0.7)
  const width = chart.backWidth / 2 + add.backWidth; // 7–12 = back width/2 + 2.5 (4.5), up to 13 and 14
  const p13 = { x: width, y: p6.y + nine };
  const p15 = { x: width + 1.5 + shoulderShift(m), y: p6.y + ten }; // 14–15 = 1.5; back shoulder 11–15
  const p16 = { x: 0, y: chart.neck / 5 + add.neck }; // front: 0–16 = neck/5 + 0.4 (0.7)
  const p17 = { x: width - add.frontIn, y: p13.y }; // 13–17 = 0.75 (1)
  const shoulder = Math.hypot(p15.x - p11.x, p15.y - p11.y), frontY = p15.y + 0.75;
  const p18 = { x: p11.x + Math.sqrt(shoulder ** 2 - (frontY - p11.y) ** 2), y: frontY }; // 11–18 = 11–15, to a line 0.75 lower
  return { p6, p8, p11, p13, p15, p16, p17, p18, waistY, armscyeDepth: depth, length: Math.max(m.length - (style.hasCuffs ? RIB_CUFF.finished : 0), p8.y + LEAST_SIDE_CM) };
}
