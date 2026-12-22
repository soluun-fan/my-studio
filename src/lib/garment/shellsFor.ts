import { Vector3 } from "three";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import { LAYER_GAP } from "./layerGap";
import type { Shell } from "./shellRound";

/** Air (m) left between the body and a piece laid round it, and between neighbouring pieces' edges. */
const AIR = { trunk: 0.03, ring: 0.012, arm: 0.012 };
const APART = 0.01;
/** How far (m) a band's shell looks further down for body when none lies beside it, and the lowest it looks. */
const BAND_STEP = 0.01, SURFACE_BOTTOM = -1;

const range = (values: number[]) => [values.reduce((a, b) => Math.min(a, b), Infinity), values.reduce((a, b) => Math.max(a, b), -Infinity)];
/** Width round the body part, and how far the piece reaches above and below its placement point along it. */
const boundsOf = (piece: GarmentPiece) => {
  const { at, isCrosswise } = piece.placement;
  const points = piece.edges.flatMap((edge) => edge.points).map((point) => (isCrosswise ? { x: point.y - at.y, y: point.x - at.x } : { x: point.x, y: point.y - at.y }));
  const [left, right] = range(points.map((point) => point.x)), [top, bottom] = range(points.map((point) => point.y));
  return { width: right - left, top, bottom };
};

/** An upright shell clear of the body between two heights and at least `around` metres round; clear of the head too with `withHead` (a hood, D-58). */
function uprightShell(mannequin: Mannequin, lowY: number, highY: number, around: number, air: number, withHead = false): Shell {
  const { positions, parts } = mannequin.surface;
  const xs: number[] = [], zs: number[] = [];
  parts.forEach((part, v) => {
    const y = positions[v * 3 + 1];
    if (y < lowY || y > highY || part.startsWith("arm") || (part === "head" && !withHead)) return;
    xs.push(Math.abs(positions[v * 3]));
    zs.push(positions[v * 3 + 2]);
  });
  // A band above the mannequin's top (a collar binding on a dress form cut at the neck) has nothing beside it: it takes the
  // shell of the nearest body below it, else its points would start nowhere (NaN) and the drape fails.
  if (xs.length === 0 && lowY > SURFACE_BOTTOM) return uprightShell(mannequin, lowY - BAND_STEP, highY, around, air, withHead);
  const [back, front] = range(zs);
  const radius = (front - back) / 2 + air;
  const straight = Math.max(0, range(xs)[1] + air - radius, (around - 2 * Math.PI * radius) / 4);
  return { centre: new Vector3(0, 0, (front + back) / 2), down: new Vector3(0, -1, 0), left: new Vector3(1, 0, 0), front: new Vector3(0, 0, 1), radius, straight };
}

/**
 * The shell each piece starts on. Trunk pieces share one, wide enough for all of them side by side; a ring (a band) has one
 * just clear of the body at its own height; a sleeve's runs down the upper arm, its front the arm's outside. A piece on a
 * higher layer gets its shell widened, so overlapping pieces start one outside the other.
 */
export function shellsFor({ pieces: all }: GarmentDesign, mannequin: Mannequin): Shell[] {
  const pieces = all.filter((piece) => !piece.part);
  const trunk = pieces.filter((piece) => piece.placement.round === "trunk").map((piece) => ({ y: piece.placement.y, turn: piece.placement.turn, layer: piece.placement.layer ?? 0, ...boundsOf(piece) }));
  // Pieces side by side need room for all of them. Overlapping pieces (layers) share their side: each side (front, back)
  // needs the room of its widest piece, whatever lies over or under it.
  const sideBySide = trunk.reduce((sum, { width }) => sum + width + APART, 0);
  const sides = [...new Set(trunk.map(({ turn }) => turn))].map((turn) => Math.max(...trunk.filter((piece) => piece.turn === turn).map(({ width }) => width)) + APART);
  const around = trunk.some(({ layer }) => layer) ? sides.reduce((sum, width) => sum + width, 0) : sideBySide;
  const trunkShell = trunk.length
    ? uprightShell(mannequin, range(trunk.map(({ y, bottom }) => y - bottom))[0], range(trunk.map(({ y, top }) => y - top))[1], around, AIR.trunk)
    : null;
  const shells = pieces.map((piece) => {
    const { round, y, isOver } = piece.placement;
    const { width, top, bottom } = boundsOf(piece);
    if (round === "trunk") return trunkShell!;
    // A belt tied over the garment is laid outside every piece round the trunk, stretched to meet its own end, and draws in from there.
    if (round === "ring" && isOver && trunkShell) {
      const radius = trunkShell.radius + (Math.max(...trunk.map(({ layer }) => layer)) + 1) * LAYER_GAP;
      return { ...trunkShell, radius, stretch: (4 * trunkShell.straight + 2 * Math.PI * radius - APART) / width };
    }
    if (round === "ring") return uprightShell(mannequin, y - Math.max(bottom, top + 0.02), y - top, width + APART, AIR.ring, piece.pieceId === "hood");
    const arm = mannequin.arms.find(({ side }) => side === (round === "armLeft" ? 1 : -1))!;
    // Pieces sharing an arm (front and back halves of a sleeve cut in one with the body) lie side by side round it.
    const aroundArm = pieces.filter((other) => other.placement.round === round).reduce((sum, other) => sum + boundsOf(other).width + APART, 0);
    const down = arm.elbow.clone().sub(arm.joint).normalize();
    const ahead = new Vector3(0, 0, 1).addScaledVector(down, -down.z).normalize();
    const outside = new Vector3().crossVectors(ahead, down).multiplyScalar(arm.side);
    return { centre: arm.joint.clone(), down, left: ahead, front: outside, radius: Math.max(arm.radii.deltoid + AIR.arm, aroundArm / (2 * Math.PI)), straight: 0 };
  });
  // A higher layer, or a piece moved out by hand (D9), starts on a wider shell.
  const widened = shells.map((shell, k) => {
    const { layer, out, round } = pieces[k].placement;
    if (!layer && !out) return shell;
    const wider = (layer ?? 0) * LAYER_GAP + (out ?? 0);
    // A layered ring keeps its length round: rounder instead of longer, or its ends start apart and it draws in open, off the body.
    const straight = round === "ring" && layer ? Math.max(0, shell.straight - (Math.PI * wider) / 2) : shell.straight;
    return { ...shell, radius: shell.radius + wider, straight };
  });
  // A generated part is laid out from the seam it hangs from (`placeParts`): its shell only stands in, and widens no other's.
  let k = 0;
  return all.map((piece) => (piece.part ? widened[0] : widened[k++]));
}
