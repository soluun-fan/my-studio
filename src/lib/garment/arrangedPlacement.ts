import { VIEWER } from "@/lib/constants";
import type { ArrangementPointId } from "@/types/arrangement";
import type { GarmentPiece, Placement } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";

/** Turn (radians) round each body part from its front, towards the body's left (+x) on the trunk and towards the front on an arm. */
const TRUNK_TURN = { front: 0, left: Math.PI / 2, back: Math.PI, right: -Math.PI / 2 } as const;
const ARM_TURN = { outside: 0, front: Math.PI / 2, back: -Math.PI / 2 } as const;

/** The piece's middle in pattern coordinates (m): the middle of the box round its edges. */
function middleOf({ edges }: GarmentPiece) {
  const points = edges.flatMap((edge) => edge.points);
  const xs = points.map(({ x }) => x), ys = points.map(({ y }) => y);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
}

/** Where on its body part a point is: the part, the turn round it, and the height (world m; for an arm, m down it from the shoulder). */
function spotOf(point: ArrangementPointId, { landmarks, arms }: Mannequin): Pick<Placement, "round" | "turn" | "y"> {
  const [part, side, level] = point.split(".");
  if (part === "trunk") {
    const y = { chest: landmarks.bustY, waist: landmarks.waistY, hip: landmarks.hipY }[level as "chest" | "waist" | "hip"];
    return { round: "trunk", turn: TRUNK_TURN[side as keyof typeof TRUNK_TURN], y };
  }
  if (part === "neck") return { round: "ring", turn: side === "back" ? Math.PI : 0, y: VIEWER.neckY };
  const round = part as "armLeft" | "armRight";
  const arm = arms.find((rig) => rig.side === (round === "armLeft" ? 1 : -1));
  const upper = arm ? arm.elbow.distanceTo(arm.joint) : 0, fore = arm ? arm.wrist.distanceTo(arm.elbow) : 0;
  return { round, turn: ARM_TURN[side as keyof typeof ARM_TURN], y: level === "lower" ? upper + fore / 2 : upper / 2 };
}

/**
 * The piece put on an arrangement point (C6): its middle on the point, wrapped round that body part as every piece starts. It keeps
 * which way it faces (`across`), its grain (`isCrosswise`) and its layer; the part, the turn round it and the height are the point's.
 * `shift`: its middle that far (m) round the body part from the point, for pieces sharing a point side by side (`sharedPointShifts`).
 */
export function arrangedPlacement(point: ArrangementPointId, piece: GarmentPiece, mannequin: Mannequin, shift = 0): Placement {
  const middle = middleOf(piece), { across, isCrosswise } = piece.placement;
  const at = isCrosswise ? { ...middle, y: middle.y - shift * across } : { ...middle, x: middle.x - shift * across };
  return { ...piece.placement, ...spotOf(point, mannequin), at };
}
