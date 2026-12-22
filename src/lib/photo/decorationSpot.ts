import type { DecorationBox, DecorationFrame, DecorationOn, DecorationSpot } from "@/types/photoDecoration";

type Point = { x: number; y: number };

/** Half the shoulders' width between the shoulder joints on an adult (cm), as the badge's (D-79): the photo's scale. */
const HALF_SHOULDERS_CM = 19;
/** A box whose middle lies this close to an arm (in half shoulders) and outside the shoulders is on a sleeve. */
const ON_ARM = { near: 0.5, outside: 0.85 };
/** The garment's top above the shoulder joints when it starts there (in half shoulders): the neck's base. */
const NECK_ABOVE = 0.12;

const minus = (a: Point, b: Point) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** How far along an arm (shoulder, elbow, wrist) the point nearest `point` lies, and how far it is from the arm. */
function alongArm(arm: Point[], point: Point): { along: number; off: number } {
  let best = { along: 0, off: Infinity }, walked = 0;
  for (let k = 0; k + 1 < arm.length; k++) {
    const step = minus(arm[k + 1], arm[k]), length = Math.hypot(step.x, step.y) || 1e-9;
    const t = clamp(dot(minus(point, arm[k]), step) / (length * length), 0, 1);
    const off = Math.hypot(point.x - (arm[k].x + step.x * t), point.y - (arm[k].y + step.y * t));
    if (off < best.off) best = { along: walked + t * length, off };
    walked += length;
  }
  return best;
}

/**
 * Where a decoration boxed on a photo lies on the garment (D-82), from the wearer's joints: the photo's scale from the shoulders' width
 * (19 cm each side); the side and across from the line through the shoulders' and hips' middles, towards the wearer's left joint
 * (the photo's left is the wearer's right when they face the camera, and the joints are named for the wearer); down as a share of
 * the garment from its top to its hem; on a sleeve, cm down the nearer arm from the shoulder. `on`: what the reader said, when one
 * did (a sleeve, the back, the collar); a box drawn by hand is placed from where it lies. Null when the shoulders are not apart.
 */
export function decorationSpot(frame: DecorationFrame, box: DecorationBox, on?: DecorationOn): DecorationSpot | null {
  const at = ({ x, y }: Point) => ({ x: x * frame.aspect, y });
  const j = Object.fromEntries(Object.entries(frame.joints).map(([name, point]) => [name, at(point)])) as Record<keyof DecorationFrame["joints"], Point>;
  const toLeft = minus(j.shoulderL, j.shoulderR), half = Math.hypot(toLeft.x, toLeft.y) / 2;
  if (half < 1e-3) return null;
  const unit = { x: toLeft.x / (2 * half), y: toLeft.y / (2 * half) }, cm = HALF_SHOULDERS_CM / half;
  const middle = at({ x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 });
  const width = (box.right - box.left) * frame.aspect, height = box.bottom - box.top;
  const size = { widthCm: Math.max(1, width * cm), aspect: clamp(height / Math.max(width, 1e-6), 0.05, 20) };
  const shoulders = { x: (j.shoulderL.x + j.shoulderR.x) / 2, y: (j.shoulderL.y + j.shoulderR.y) / 2 }, hips = { x: (j.hipL.x + j.hipR.x) / 2, y: (j.hipL.y + j.hipR.y) / 2 };
  // The centre line at the box's height, between the shoulders' middle and the hips'.
  const t = (middle.y - shoulders.y) / ((hips.y - shoulders.y) || 1e-6);
  const centre = { x: shoulders.x + (hips.x - shoulders.x) * t, y: middle.y };
  const across = dot(minus(middle, centre), unit) * cm;
  const arms = { left: alongArm([j.shoulderL, j.elbowL, j.wristL], middle), right: alongArm([j.shoulderR, j.elbowR, j.wristR], middle) };
  const armSide = arms.left.off <= arms.right.off ? "left" : "right", arm = arms[armSide];
  const isSleeve = on === "left_sleeve" || on === "right_sleeve" || (on === undefined && arm.off < half * ON_ARM.near && Math.abs(across) > HALF_SHOULDERS_CM * ON_ARM.outside);
  if (isSleeve) return { region: "sleeve", side: armSide, acrossCm: 0, downShare: 0, downCm: Math.max(0, arm.along * cm), ...size };
  const top = frame.top === null ? shoulders.y - half * NECK_ABOVE : frame.top;
  const hem = frame.hem !== null && frame.hem > top ? frame.hem : hips.y + (hips.y - shoulders.y) * 0.15;
  const region = on === "back" ? "back" : on === "collar" ? "collar" : "front";
  return { region, side: across >= 0 ? "left" : "right", acrossCm: across, downShare: clamp((middle.y - top) / (hem - top), 0, 1), downCm: 0, ...size };
}
