import { Vector3 } from "three";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { pointAtLength } from "@/lib/pattern/pointAtLength";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { ArmholeShape, ArmRig, PatternLine, PieceGrid, SleeveDims, TorsoProfile } from "@/types/garment3d";
import type { PatternPiece, Point } from "@/types/pattern";
import { armholePhiAtShare } from "./armholePhiAtShare";
import { armholeRingPoint } from "./armholeRingPoint";
import { clearOfArm } from "./clearOfArm";
import { smoothSleeveOnArm } from "./smoothSleeveOnArm";
import type { SleeveFrame } from "./sleeveFrame";
import { sleeveRing } from "./sleeveRing";

const COLUMNS = 64;
const ROWS = 48;
/** Along the arm (m, past the armpit) where the cap has become the round sleeve. */
const CAP_JOIN = 0.04;
const LINE_LIFT = 0.002;
/** Gap (m) between a posed arm and the sewn sleeve before the cloth settles onto it. */
const ARM_CLEARANCE = 0.006;

const lerp2 = (from: Point, to: Point, t: number): Point => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
const bezier = (p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3, t: number) => {
  const u = 1 - t;
  return p0.clone().multiplyScalar(u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t);
};

/**
 * Sleeve meshed from its 2D pattern: columns run from the back underarm, over the cap top, to the front
 * underarm; each column is a straight line from the cap curve down to the hem. Sewn, the cap edge lies on
 * the 3D armhole (front cap half on the front armhole, back on back, eased in by length), rounds over into
 * the sleeve and tapers to the hem along the arm axis. Flat, it is the pattern laid along `flatFrame` (the empty
 * sleeve's hang), so the exploded piece stays flat even when the sewn sleeve follows a posed arm.
 */
export function buildSleevePiece(
  piece: PatternPiece,
  profile: TorsoProfile,
  armhole: ArmholeShape,
  frame: SleeveFrame,
  dims: SleeveDims,
  side: 1 | -1,
  flatFrame: SleeveFrame = frame,
  arm?: ArmRig,
) {
  const [backCap, frontCap, toFrontHem, toBackHem] = piece.outline;
  if (backCap.kind !== "cubic" || frontCap.kind !== "cubic") return null;
  const backCurve = sampleCubic(piece.start, backCap.c1, backCap.c2, backCap.to, 48);
  const frontCurve = sampleCubic(backCap.to, frontCap.c1, frontCap.c2, frontCap.to, 48);
  const backLength = polylineLength(backCurve);
  const frontLength = polylineLength(frontCurve);
  const capPoint = (s: number) =>
    s < 0 ? pointAtLength(backCurve, (1 + s) * backLength).point : pointAtLength(frontCurve, s * frontLength).point;
  const hemPoint = (s: number) => lerp2(toBackHem.to, toFrontHem.to, (s + 1) / 2);

  const phiAt = armholePhiAtShare(profile, armhole);
  const ringRadius = (along: number) => dims.topRadius + (dims.hemRadius - dims.topRadius) * Math.max(0, along / frame.length);
  const columns = Array.from({ length: COLUMNS + 1 }, (_, column) => {
    const s = (column / COLUMNS) * 2 - 1;
    const root = armholeRingPoint(profile, armhole, side, s >= 0 ? phiAt(s) : Math.PI * 2 - phiAt(-s));
    // The cap leaves the armhole heading out from the body and down the arm, and joins the round sleeve
    // just past the armpit (tangent to it), so it never dips into the torso or folds back.
    const join = Math.min(frame.length * 0.6, CAP_JOIN);
    const joinPoint = sleeveRing(frame, join, ringRadius(join), Math.PI * s);
    const reach = root.distanceTo(joinPoint) * 0.4;
    const leave = new Vector3(root.x, 0, root.z).normalize().multiplyScalar(0.6).add(frame.direction).normalize();
    const handles = [root.clone().addScaledVector(leave, reach), joinPoint.clone().addScaledVector(frame.direction, -reach)];
    let capLength = 0;
    for (let i = 1; i <= 16; i++) capLength += bezier(root, handles[0], handles[1], joinPoint, i / 16).distanceTo(bezier(root, handles[0], handles[1], joinPoint, (i - 1) / 16));
    const pointAt = (share: number) => {
      const distance = share * (capLength + frame.length - join);
      if (distance <= capLength) return bezier(root, handles[0], handles[1], joinPoint, distance / capLength);
      const along = join + distance - capLength;
      return sleeveRing(frame, along, ringRadius(along), Math.PI * s);
    };
    return { pointAt, cap: capPoint(s), hem: hemPoint(s) };
  });

  // Flat: cap top at the shoulder tip, pattern length down the arm, front half toward the body side.
  const tip = new Vector3(side * profile.shoulder.a, profile.shoulderY, 0);
  const toFlat = (point: Point, lift = 0) =>
    tip.clone().addScaledVector(flatFrame.direction, point.y / 100).addScaledVector(flatFrame.up, -point.x / 100).setZ(lift);

  const grid: PieceGrid = { wrapped: [], flat: [], uv: [], flip: side === -1 };
  for (let row = 0; row <= ROWS; row++) {
    const t = (row / ROWS) ** 1.3;
    // On a posed arm the cap is lifted over the deltoid (the root row stays sewn to the armhole).
    grid.wrapped.push(columns.map(({ pointAt }) => (arm && row > 0 ? clearOfArm(pointAt(t), arm, ARM_CLEARANCE) : pointAt(t))));
    const patternRow = columns.map(({ cap, hem }) => lerp2(cap, hem, t));
    grid.flat.push(patternRow.map((point) => toFlat(point)));
    grid.uv.push(patternRow.map((point): [number, number] => [point.x / 100, -point.y / 100]));
  }

  if (arm) smoothSleeveOnArm(grid.wrapped, arm, ARM_CLEARANCE);

  const closedLine = (points: Point[]) => [...points, points[0]].map((point) => toFlat(point, LINE_LIFT));
  const lines: PatternLine[] = [
    { points: closedLine(flattenOutline(piece.start, piece.outline).points), isCut: false },
    { points: closedLine(piece.cutPoints), isCut: true },
  ];
  return { grid, lines };
}
