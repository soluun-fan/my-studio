import { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";
import { AVATAR_DETAIL_RANGES } from "@/lib/body/avatarDetailRanges";
import type { ArmRig, AvatarDetail, MannequinSettings } from "@/types/garment3d";
import type { CutEnd, Mannequin, MannequinRequest, Surface } from "@/types/mannequin";
import { buildHead } from "./buildHead";
import { closeRim } from "./closeRim";
import { cutArm } from "./cutArm";
import { cutNeck } from "./cutNeck";
import { cutSurface } from "./cutSurface";
import { extendRim } from "./extendRim";
import { evenColumn } from "./evenColumn";
import { drawnHeads } from "./drawnHeads";
import { fitFigure } from "./fitFigure";
import { formBase } from "./formBase";
import { loadBodyModel } from "./loadBodyModel";
import { padTorso } from "./padTorso";
import { poseLegs } from "./poseLegs";
import { posedArm } from "./posedArm";
import { poseArm } from "./poseArm";
import { strideLegs } from "./strideLegs";
import { restoreGirths } from "./restoreGirths";
import { restArm } from "./restArm";
import { smoothSurface } from "./smoothSurface";
import { softenChest } from "./softenChest";

/** Smoothing passes over the skin: muscles stay, skin detail goes. */
const SMOOTHING = 15;
/** How fully the chest is padded towards a taut tape: a bust keeps some of its shape. */
const CHEST_PADDING = { female: 0.5, male: 1 };
/** A form's neck ends this far (m) above the neck point. */
const NECK_TOP = 0.07;
/** How far a neck leans forward as it rises (m per m), and how its continuation is joined on. */
const NECK_LEAN = 0.25;
const NECK_TAPER = 0.05;
const NECK_ROWS = 8;
const NECK_SMOOTHING = 25;
/** How far (m) a dress form reaches below the garment's hem, and at least below its hips. */
const BELOW_HEM = 0.12;
const BELOW_HIP = 0.1;
/** How far (degrees) relaxed arms stand away from the body: far enough for the cloth of sleeve and side between them. */
const ARM_HANG = 32;

/** The detail measurements a dress form keeps: its torso's. Its arms are a form's own and it ends at the hips. */
const torsoDetails = (details: MannequinSettings["details"] = {}) => Object.fromEntries(Object.entries(details).filter(([key]) => !AVATAR_DETAIL_RANGES[key as AvatarDetail].isBodyOnly));

const smooth = (from: number, to: number, value: number) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

function endOf({ positions }: Surface, rim: number[], y: number): CutEnd {
  const xs = rim.map((point) => positions[point * 3]), zs = rim.map((point) => positions[point * 3 + 2]);
  const [left, right, back, front] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  return { x: (left + right) / 2, y, z: (back + front) / 2, halfWidth: (right - left) / 2, halfDepth: (front - back) / 2 };
}

/**
 * The mannequin a garment is fitted on, made from a human body with the given measurements: smoothed and padded like a
 * shop mannequin, its arms posed by their skeleton. A body keeps its limbs and gets a plain head; a dress form is cut at
 * the neck, below the hips and, unless it has arms, at the armholes or upper arms. The same surface is drawn and draped on.
 */
export function buildMannequin({ measurements, mannequin: { kind, gender, display, pose, height, details, muscle, armPose, legPose } }: MannequinRequest): Mannequin {
  // A whole body's own height and arms: a dress form is as tall as its stand and has a form's arms (no upper-arm girth or arm length).
  const body = kind === "body" ? fitFigure(measurements, gender, height, details, muscle) : fitFigure(measurements, gender, undefined, torsoDetails(details), muscle);
  const { model, landmarks } = body;
  const unsmoothed = body.positions.slice();
  const { armpitY, hipY } = landmarks;
  const count = model.bodyVertexCount;
  const part = (point: number) => model.regions[model.region[point]];
  const hasArms = kind === "body" || display === "full";
  const crownY = Array.from({ length: count }, (_, v) => body.positions[v * 3 + 1]).reduce((top, y) => Math.max(top, y), 0);

  const rest = ([-1, 1] as const).map((side) => restArm(body, side));
  // Fingers are thinner than the smoothing reaches: hands keep their shape.
  const isHand = (point: number) => /^(hand|thumb|index|middle|ring|pinky)/.test(model.bones[model.boneIndex[point * 4]].name);
  const evenOut = () => smoothSurface(body.positions, model.triangles, Float32Array.from({ length: count }, (_, v) => (isHand(v) ? 0 : 1)), SMOOTHING);
  evenOut();
  const { tape } = loadBodyModel(gender);
  // Fully padded at a form's hips, where it goes on as one column; a body's seat is left to run into its legs.
  padTorso(body.positions, tape.seat, hipY - 0.01, armpitY + 0.04, (y) => {
    const atHip = kind === "form" ? 1 : 0, above = smooth(hipY, landmarks.waistY, y);
    return (atHip + (CHEST_PADDING[gender] - atHip) * above) * (1 - smooth(armpitY - 0.03, armpitY + 0.03, y));
  });
  softenChest(model, body.positions);
  evenOut();
  restoreGirths(body.positions, tape, landmarks, measurements);
  // A form goes on below the hips as one column, so nothing of the legs may show where it starts.
  if (kind === "form") padTorso(body.positions, tape.seat, hipY - 0.06, landmarks.waistY, (y) => 1 - smooth(hipY + 0.02, hipY + 0.1, y));

  if (kind === "body" && legPose) poseLegs(body, legPose);
  else if (kind === "body" && pose === "walking") strideLegs(body);
  const torso: Vector3[] = [];
  for (let v = 0; v < count; v++) if (part(v) === "torso" || part(v).startsWith("leg")) torso.push(new Vector3().fromArray(body.positions, v * 3));
  const arms = rest.map((arm): ArmRig => posedArm(arm, torso, landmarks.waistY, hasArms ? pose : "relaxed", ARM_HANG, hasArms ? armPose?.[arm.side === 1 ? "left" : "right"] : undefined));
  arms.forEach((arm, k) => poseArm(body, rest[k], arm));
  // Lowering the arms draws in the skin beside the chest.
  restoreGirths(body.positions, tape, landmarks, measurements);

  const whole: Surface = { positions: body.positions.slice(0, count * 3), triangles: Uint32Array.from(model.triangles), parts: Array.from({ length: count }, (_, v) => part(v)) };
  const neck = cutNeck(whole);
  if (kind === "body") {
    const heads = drawnHeads(whole, unsmoothed, neck, ["joint-l-eye", "joint-r-eye"].map((name) => model.joints[name]));
    return { surface: buildHead(neck.surface, neck.rim, whole, crownY), arms, landmarks, measures: body.measures, neckEnd: null, bottomEnd: null, heads, floorY: height ? body.landmarks.floorY : 0 };
  }

  // The neck goes on up the way it leans, to a level top.
  const neckTopY = VIEWER.neckY + NECK_TOP;
  const round = evenColumn(neck.rim.map((point) => [neck.surface.positions[point * 3], neck.surface.positions[point * 3 + 2]]));
  const column = extendRim(neck.surface, neck.rim, NECK_ROWS, ([, y], k, row) => {
    const share = (row + 1) / NECK_ROWS, rise = (neckTopY - y) * share;
    const [x, z] = round.at(k, share), scale = 1 - NECK_TAPER * share;
    return [round.x + x * scale, y + rise, round.z + z * scale + rise * NECK_LEAN];
  });
  const joined = column.surface;
  smoothSurface(joined.positions, joined.triangles, Float32Array.from(joined.parts, (_, v) => {
    const y = joined.positions[v * 3 + 1];
    return joined.parts[v].startsWith("arm") ? 0 : smooth(VIEWER.neckY - 0.01, VIEWER.neckY + 0.02, y) * (1 - smooth(neckTopY - 0.02, neckTopY, y));
  }), NECK_SMOOTHING);
  const neckEnd = endOf(joined, column.rim, neckTopY);
  const closed = closeRim(joined, column.rim);

  const hips = cutSurface(closed, (v) => (closed.parts[v].startsWith("arm") ? -1 : hipY + 0.004 - closed.positions[v * 3 + 1]));
  const bottomY = Math.min(VIEWER.neckY - measurements.length / 100 - BELOW_HEM, hipY - BELOW_HIP);
  const { surface, bottomEnd } = formBase(hips.surface, hips.rim, bottomY);
  let form = surface;
  if (!hasArms) for (const arm of arms) form = cutArm(form, armpitY, arm, display === "torso" ? "armhole" : "upperArm");
  return { surface: form, arms, landmarks, measures: body.measures, neckEnd, bottomEnd, heads: null, floorY: 0 };
}
