import type { BodyMeasurements, BodyModel, BodyShape } from "@/types/body";
import { composeBody } from "./composeBody";
import { measureBody } from "./measureBody";
import type { BodyTape } from "./measureBody";
import { shapeWeights } from "./shapeWeights";

/** The measurement targets the fit drives, by the measurement each one changes. */
const GIRTH_TARGETS = { bust: "torso/measure-bust-circ", waist: "torso/measure-waist-circ", hip: "torso/measure-hips-circ" } as const;
/** Belly volume, used for waists past the waist target's range (a large waist sits mostly in front). */
const BELLY = "stomach/stomach-pregnant";
const ROUNDS = 6;
const TOLERANCE_CM = 0.2;
/** Finite-difference step for each control's effect. */
const PROBE = 0.05;
/**
 * Measurement targets may run past MakeHuman's ±1 slider range (linear extrapolation): its range ends near size 44–46,
 * and size charts go to 52+. Beyond about ±2 the shape distorts.
 */
const MEASURE_LIMIT = 2;

type Girth = keyof typeof GIRTH_TARGETS;

/**
 * Fits the body to measurements, as a statistical body model is fitted (Allen et al. 2004): height first through the
 * height control, overall size through the weight control, then bust, waist and hip each through its own measurement
 * target, by secant steps on the tape-measured result, a few rounds because each control moves the others a little.
 * The stature left over is closed by scaling heights only, which leaves the girths as they are.
 */
export function fitBody(model: BodyModel, wanted: BodyMeasurements, tape: BodyTape) {
  const shape: BodyShape = { muscle: 0.5, weight: 0.5, height: 0.5, measures: {} };
  const measure = () => measureBody(model, composeBody(model, shapeWeights(shape)), tape).measurements;
  const solve = (read: () => number, goal: number, get: () => number, set: (value: number) => void, low: number, high: number) => {
    const start = get(), now = read();
    // Probe towards the middle of the range, so a control at its limit can still come back.
    set(start + (start + PROBE > high ? -PROBE : PROBE));
    const slope = (read() - now) / (get() - start);
    set(Math.abs(slope) < 1e-6 ? start : Math.min(high, Math.max(low, start + (goal - now) / slope)));
  };
  const girths = Object.keys(GIRTH_TARGETS) as Girth[];
  const meanGirth = (m: BodyMeasurements) => (m.bust + m.waist + m.hip) / 3;
  const goalMean = meanGirth(wanted);
  for (let round = 0; round < ROUNDS; round++) {
    solve(() => measure().height, wanted.height, () => shape.height, (v) => { shape.height = v; }, 0, 1);
    if (round < 2) solve(() => meanGirth(measure()), goalMean, () => shape.weight, (v) => { shape.weight = v; }, 0, 1);
    for (const girth of girths) {
      const name = GIRTH_TARGETS[girth];
      solve(() => measure()[girth], wanted[girth], () => shape.measures[name] ?? 0, (v) => { shape.measures[name] = v; }, -MEASURE_LIMIT, MEASURE_LIMIT);
    }
    if ((shape.measures[GIRTH_TARGETS.waist] ?? 0) >= MEASURE_LIMIT || (shape.measures[BELLY] ?? 0) > 0) {
      solve(() => measure().waist, wanted.waist, () => shape.measures[BELLY] ?? 0, (v) => { shape.measures[BELLY] = v; }, 0, 1);
    }
    const now = measure();
    if (girths.every((girth) => Math.abs(now[girth] - wanted[girth]) < TOLERANCE_CM)) break;
  }
  const positions = composeBody(model, shapeWeights(shape));
  const { measurements, landmarks } = measureBody(model, positions, tape);
  const stretch = wanted.height / measurements.height;
  for (let i = 1; i < positions.length; i += 3) positions[i] = landmarks.floorY + (positions[i] - landmarks.floorY) * stretch;
  return { shape, positions, ...measureBody(model, positions, tape) };
}
