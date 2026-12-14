import { VIEWER } from "@/lib/constants";
import type { DeelDraft } from "@/types/deel";
import type { DeelWornMesh, Ring } from "@/types/deelFitting";
import type { DeelDesign } from "@/types/deelPattern";
import type { MannequinMesh } from "@/types/mannequin";
import { DEEL_PATTERN_SETTINGS } from "../deelPatternSettings";
import { quarterWidthAt } from "./quarterWidthAt";
import { ringsToMesh } from "./ringsToMesh";
import { trunkSlice } from "./trunkSlice";
import { tubeAlong } from "./tubeAlong";

type Level = { y: number; cz: number; radii: number[] };
type Vec = [number, number, number];

const { segments: N, clearance, band, rings: RINGS, flatness } = DEEL_PATTERN_SETTINGS.fitting;
const angleOf = (k: number) => (2 * Math.PI * k) / N;
/** Where the sleeve's tube starts (m from the centre line, beside the neck) and how much of its shoulder width it has there. */
const neckHalf = 0.065;
const NECK_SHARE = 0.6;
/** Ramanujan's perimeter of an ellipse with half-axes a and b. */
const perimeter = (a: number, b: number) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
const ringOf = ({ y, cz, radii }: Level, grow = 0): Ring => radii.map((r, k) => [(r + grow) * Math.cos(angleOf(k)), y, cz + (r + grow) * Math.sin(angleOf(k))]);

/** Cloth round the body at a level: an ellipse of the pattern's circumference (if any), never closer than `clearance`. */
function levelAt(trunk: number[], cutoff: number, y: number, circumference: number | null, floor: number[] | null): Level | null {
  const slice = trunkSlice(trunk, y, band, N);
  if (!slice) return null;
  const across = Math.max(slice.radii[0], slice.radii[N / 2]);
  const deep = Math.max(slice.radii[N / 4], slice.radii[(3 * N) / 4]);
  // A hanging deel keeps one flattened oval from the chest down, whatever the body does under it.
  const ratio = circumference && y < cutoff ? flatness : deep / across;
  const a = circumference ? circumference / perimeter(1, ratio) : 0;
  const b = a * ratio;
  const radii = slice.radii.map((body, k) => {
    const [c, s] = [Math.cos(angleOf(k)), Math.sin(angleOf(k))];
    const ellipse = a ? (a * b) / Math.hypot(b * c, a * s) : 0;
    return Math.max(ellipse, body + clearance, floor?.[k] ?? 0);
  });
  // Cloth bridges hollows: each angle at least the mean of its neighbours, twice round.
  for (let pass = 0; pass < 2; pass++) radii.forEach((r, k) => (radii[k] = Math.max(r, (radii[(k + N - 1) % N] + radii[(k + 1) % N]) / 2)));
  return { y, cz: slice.cz, radii };
}

/** A point just outside the cloth at a level and angle, between the two levels round it. */
function onCloth(levels: Level[], y: number, angle: number): Vec {
  const below = Math.max(1, levels.findIndex((level) => level.y <= y));
  const [upper, lower] = [levels[below - 1], levels[below]];
  const t = upper.y === lower.y ? 0 : (upper.y - y) / (upper.y - lower.y);
  const k = Math.round((angle / (2 * Math.PI)) * N) % N;
  const r = upper.radii[k] + (lower.radii[k] - upper.radii[k]) * t + 0.003;
  const cz = upper.cz + (lower.cz - upper.cz) * t;
  return [r * Math.cos(angle), y, cz + r * Math.sin(angle)];
}

/**
 * The deel worn on the mannequin, as a parametric stand-in (no cloth simulation): the body a tube whose rings take the
 * drafted block's own widths (quarter width × 4) at the mannequin's levels, flaring to the drafted hem; sleeves down the
 * arms from the block's underarm to its sleeve end (2 × C and 2 × D), past the wrist by what the sleeve length leaves;
 * the stand collar at the neck; band cuffs and the энгэр line on the wearer's right. Everything keeps `clearance` off
 * the body. Metres, the mannequin's frame. Pure.
 */
export function deelWornMesh(draft: DeelDraft, mannequin: MannequinMesh, design: DeelDesign, sleeveCm: number, neckCm: number): DeelWornMesh {
  // The trunk, neck and legs; the arms, shoulder caps included, are inside the sleeves.
  const trunk: number[] = [];
  mannequin.region.forEach((r, i) => {
    if (!mannequin.regions[r].startsWith("arm")) trunk.push(...mannequin.position.slice(i * 3, i * 3 + 3));
  });
  const neckY = VIEWER.neckY;
  const { C, C2, D, B } = draft.points;
  const right = mannequin.arms.find((arm) => arm.side === 1) ?? mannequin.arms[0];
  const shoulderY = right.joint[1] + right.radii.deltoid * 0.8;
  const hemY = Math.max(mannequin.floorY + 0.03, neckY - B.y / 1000);

  const levels: Level[] = [];
  const neckLevel = levelAt(trunk, 0, neckY + 0.005, (neckCm / 100) * 1.08, null);
  if (neckLevel) levels.push(neckLevel);
  for (let i = 0; i < RINGS; i++) {
    const y = shoulderY + ((hemY - shoulderY) * i) / (RINGS - 1);
    const depthMm = (neckY - y) * 1000;
    // Above the underarm the body is as wide as there (the block runs straight up to the shoulder fold).
    // From the shoulder the body widens to the block's width at the underarm (C2), where the sleeve's underside meets it.
    const rise = Math.min(1, Math.max(0, (depthMm - (neckY - shoulderY) * 1000) / (C2.y - (neckY - shoulderY) * 1000)));
    const pattern = (4 * quarterWidthAt(draft, depthMm) * rise) / 1000;
    const previous = levels.at(-1);
    const floor = y < mannequin.landmarks.waistY && previous ? previous.radii : null;
    const level = levelAt(trunk, mannequin.landmarks.bustY, y, pattern, floor);
    if (level) levels.push(level);
    else if (previous) levels.push({ ...previous, y });
  }

  const sleeveTop = (2 * C.y) / 1000 / (2 * Math.PI);
  const sleeveEnd = (2 * D.y) / 1000 / (2 * Math.PI);
  // A deel's sleeve is cut in one with the body: it runs from the neck along the shoulder fold, over the shoulder and
  // down the arm, so the sleeve starts at the collar (hidden inside it), not at a seam on the shoulder.
  const sleeves = mannequin.arms.map((arm) => {
    const shoulder = Math.max(sleeveTop, arm.radii.deltoid + clearance + 0.01);
    const start: Vec = [arm.joint[0], arm.joint[1] + 0.01, arm.joint[2]];
    const inner = shoulder * NECK_SHARE;
    const root: Vec = [arm.side * neckHalf, neckY - 0.012 - inner, arm.joint[2]];
    const along = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    // The sleeve length is measured from the nape (centre back), over the shoulder point, to the base of the thumb.
    const nape: Vec = [0, neckY, arm.joint[2]];
    const reached = along(nape, start) + along(start, arm.elbow) + along(arm.elbow, arm.wrist);
    const extra = Math.min(0.12, Math.max(0.03, sleeveCm / 100 - reached));
    const direction = arm.wrist.map((v, a) => v - arm.elbow[a]);
    const size = Math.hypot(...direction);
    const end = arm.wrist.map((v, a) => v + (direction[a] / size) * extra) as Vec;
    const radii = [
      inner,
      shoulder,
      Math.max((sleeveTop + sleeveEnd) / 2, arm.radii.elbow + clearance),
      Math.max(sleeveEnd, arm.radii.wrist + clearance),
      Math.max(sleeveEnd, arm.radii.wrist + clearance),
    ];
    return { path: [root, start, arm.elbow, arm.wrist, end] as Vec[], radii, end, direction: direction.map((v) => v / size) as Vec };
  });

  const depth = DEEL_PATTERN_SETTINGS.cuffBandDepth / 1000;
  const cuffs = design.cuffBand
    ? sleeves.map(({ end, direction, radii }) => {
        const from = end.map((v, a) => v - direction[a] * depth) as Vec;
        return ringsToMesh(tubeAlong([from, end], [radii[4] + 0.005, radii[4] + 0.006], 3, N));
      })
    : [];
  const collarHeight = (neckCm / 10 + 1) / 100;
  const collar = design.collar && neckLevel ? ringsToMesh([ringOf({ ...neckLevel, y: neckY - 0.004 }, 0.002), ringOf({ ...neckLevel, y: neckY + collarHeight }, 0)]) : null;

  const underarmY = neckY - C2.y / 1000;
  const top = neckY - 0.015;
  const enger: Vec[] = Array.from({ length: 14 }, (_, i) => {
    const t = i / 13;
    return onCloth(levels, top + (underarmY - top) * t ** 1.8, Math.PI / 2 + (Math.PI / 2) * t ** 0.6);
  });
  for (let i = 1; i <= 8; i++) enger.push(onCloth(levels, underarmY + ((hemY + 0.01 - underarmY) * i) / 8, Math.PI));

  return {
    body: ringsToMesh(levels.map((level) => ringOf(level))),
    sleeves: sleeves.map(({ path, radii }) => ringsToMesh(tubeAlong(path, radii, 28, N))),
    cuffs,
    collar,
    enger,
  };
}
