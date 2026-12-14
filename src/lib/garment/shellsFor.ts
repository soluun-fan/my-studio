import { Vector3 } from "three";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { Shell } from "./shellRound";

/** Air (m) left between the body and a piece laid round it, and between neighbouring pieces' edges. */
const AIR = { trunk: 0.03, ring: 0.012, arm: 0.012 };
const APART = 0.01;

const range = (values: number[]) => [values.reduce((a, b) => Math.min(a, b), Infinity), values.reduce((a, b) => Math.max(a, b), -Infinity)];
const boundsOf = (piece: GarmentPiece) => {
  const points = piece.edges.flatMap((edge) => edge.points);
  const [left, right] = range(points.map((point) => point.x)), [top, bottom] = range(points.map((point) => point.y));
  return { width: right - left, top: top - piece.placement.at.y, bottom: bottom - piece.placement.at.y };
};

/** An upright shell clear of the body between two heights and at least `around` metres round. */
function uprightShell({ surface: { positions, parts } }: Mannequin, lowY: number, highY: number, around: number, air: number): Shell {
  const xs: number[] = [], zs: number[] = [];
  parts.forEach((part, v) => {
    const y = positions[v * 3 + 1];
    if (y < lowY || y > highY || part.startsWith("arm") || part === "head") return;
    xs.push(Math.abs(positions[v * 3]));
    zs.push(positions[v * 3 + 2]);
  });
  const [back, front] = range(zs);
  const radius = (front - back) / 2 + air;
  const straight = Math.max(0, range(xs)[1] + air - radius, (around - 2 * Math.PI * radius) / 4);
  return { centre: new Vector3(0, 0, (front + back) / 2), down: new Vector3(0, -1, 0), left: new Vector3(1, 0, 0), front: new Vector3(0, 0, 1), radius, straight };
}

/**
 * The shell each piece starts on. Trunk pieces share one, wide enough for all of them side by side; a ring (a band) has one
 * just clear of the body at its own height; a sleeve's runs down the upper arm, its front the arm's outside.
 */
export function shellsFor({ pieces }: GarmentDesign, mannequin: Mannequin): Shell[] {
  const trunk = pieces.filter((piece) => piece.placement.round === "trunk").map((piece) => ({ y: piece.placement.y, ...boundsOf(piece) }));
  const trunkShell = trunk.length
    ? uprightShell(mannequin, range(trunk.map(({ y, bottom }) => y - bottom))[0], range(trunk.map(({ y, top }) => y - top))[1], trunk.reduce((sum, { width }) => sum + width + APART, 0), AIR.trunk)
    : null;
  return pieces.map((piece) => {
    const { round, y } = piece.placement;
    const { width, top, bottom } = boundsOf(piece);
    if (round === "trunk") return trunkShell!;
    if (round === "ring") return uprightShell(mannequin, y - Math.max(bottom, top + 0.02), y - top, width + APART, AIR.ring);
    const arm = mannequin.arms.find(({ side }) => side === (round === "armLeft" ? 1 : -1))!;
    const down = arm.elbow.clone().sub(arm.joint).normalize();
    const ahead = new Vector3(0, 0, 1).addScaledVector(down, -down.z).normalize();
    const outside = new Vector3().crossVectors(ahead, down).multiplyScalar(arm.side);
    return { centre: arm.joint.clone(), down, left: ahead, front: outside, radius: Math.max(arm.radii.deltoid + AIR.arm, (width + APART) / (2 * Math.PI)), straight: 0 };
  });
}
