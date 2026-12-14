import type { BodyMeasurements, BodyModel, BodyShape } from "@/types/body";
import { composeBody } from "./composeBody";
import { measureBody } from "./measureBody";
import { measureUpperArm } from "./measureUpperArm";
import type { BodyTape } from "./measureBody";
import { shapeWeights } from "./shapeWeights";

/** The measurement targets the fit drives, by the measurement each one changes. */
const GIRTH_TARGETS = { bust: "torso/measure-bust-circ", waist: "torso/measure-waist-circ", hip: "torso/measure-hips-circ" } as const;
/** The upper arms' girth, fitted only when a body is given its own. */
const UPPER_ARM = "arms/measure-upperarm-circ";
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
/**
 * Overall size runs along one path through MakeHuman's build controls, so the model's own range is used first: up to 1
 * it is the weight control at average muscle (MakeHuman's range); from 1 to 1.5 the heaviest body softens to the least
 * muscle (heavy bodies are mostly soft tissue; at average muscle the heaviest woman measures only about 91/71/103);
 * past 1.5 weight runs on along its own direction, to 1.6. Measurement targets past their range had made the rest:
 * a large torso on thin arms, neck and legs.
 */
const SIZE_LIMIT = 2.1;
const SIZE_STEPS = 4;

/** Muscle and weight (MakeHuman's macro scale) at an overall size on that path. */
function buildAt(size: number) {
  if (size <= 1) return { muscle: 0.5, weight: size };
  if (size <= 1.5) return { muscle: 0.5 - (size - 1), weight: 1 };
  return { muscle: 0, weight: 1 + (size - 1.5) };
}

/** The end of the stretch of the size path a size lies on. */
const nextBend = (size: number) => (size <= 1 ? 1 : size <= 1.5 ? 1.5 : SIZE_LIMIT);

type Girth = keyof typeof GIRTH_TARGETS;

/**
 * The shape controls fitted to measurements, with overall size allowed up to `sizeLimit` on the size path: height
 * through the height control, size through the build (see `buildAt`) on the mean girth, then bust, waist and hip each
 * through its own measurement target, by secant steps on the tape-measured result, a few rounds because each control
 * moves the others a little.
 */
function fitShape(model: BodyModel, wanted: BodyMeasurements, tape: BodyTape, sizeLimit: number, upperArm?: number, proportions: Record<string, number> = {}) {
  const shape: BodyShape = { muscle: 0.5, weight: 0.5, height: 0.5, measures: { ...proportions } };
  let size = 0.5;
  const measure = () => measureBody(model, composeBody(model, shapeWeights(shape)), tape).measurements;
  const solve = (read: () => number, goal: number, get: () => number, set: (value: number) => void, low: number, high: number, bend = high) => {
    const start = get(), now = read();
    // Probe towards the middle of the range, so a control at its limit can still come back, and never across a bend
    // in the size path (a slope taken across it mixes two slopes).
    set(start + (start + PROBE > bend ? -PROBE : PROBE));
    const slope = (read() - now) / (get() - start);
    set(Math.abs(slope) < 1e-6 ? start : Math.min(high, Math.max(low, start + (goal - now) / slope)));
  };
  const girths = Object.keys(GIRTH_TARGETS) as Girth[];
  const meanGirth = (m: BodyMeasurements) => (m.bust + m.waist + m.hip) / 3;
  const goalMean = meanGirth(wanted);
  const solveSize = () => solve(() => meanGirth(measure()), goalMean, () => size, (v) => { size = v; Object.assign(shape, buildAt(v)); }, 0, sizeLimit, Math.min(sizeLimit, nextBend(size)));
  for (let round = 0; round < ROUNDS; round++) {
    solve(() => measure().height, wanted.height, () => shape.height, (v) => { shape.height = v; }, 0, 1);
    if (round < 2) solveSize();
    // Past the model's own range the path bends, so a single secant step falls short: take a few more before any
    // measurement target is set (later, the targets and the size would trade the same girth back and forth).
    for (let step = 0; round === 0 && size > 1 && step < SIZE_STEPS; step++) solveSize();
    for (const girth of girths) {
      const name = GIRTH_TARGETS[girth];
      solve(() => measure()[girth], wanted[girth], () => shape.measures[name] ?? 0, (v) => { shape.measures[name] = v; }, -MEASURE_LIMIT, MEASURE_LIMIT);
    }
    if ((shape.measures[GIRTH_TARGETS.waist] ?? 0) >= MEASURE_LIMIT || (shape.measures[BELLY] ?? 0) > 0) {
      solve(() => measure().waist, wanted.waist, () => shape.measures[BELLY] ?? 0, (v) => { shape.measures[BELLY] = v; }, 0, 1);
    }
    const armNow = () => measureUpperArm(model, composeBody(model, shapeWeights(shape)), tape.arm);
    if (upperArm) solve(armNow, upperArm, () => shape.measures[UPPER_ARM] ?? 0, (v) => { shape.measures[UPPER_ARM] = v; }, -MEASURE_LIMIT, MEASURE_LIMIT);
    const now = measure();
    if (girths.every((girth) => Math.abs(now[girth] - wanted[girth]) < TOLERANCE_CM) && (!upperArm || Math.abs(armNow() - upperArm) < TOLERANCE_CM)) break;
  }
  return { shape, size };
}

/**
 * Fits the body to measurements, as a statistical body model is fitted (Allen et al. 2004). First within the model's
 * own build range (weight up to 1 at average muscle); a body that runs out of it (all the weight, the belly, or a
 * measurement target at its limit) is fitted again with size free along the rest of the path, so it is made large by build (arms, neck and legs with it) and not by torso targets alone.
 * The stature left over is closed by scaling heights only, which leaves the girths as they are. `proportions` are target
 * weights held as given (an avatar's dials): the girths and height are fitted around them.
 */
export function fitBody(model: BodyModel, wanted: BodyMeasurements, tape: BodyTape, upperArm?: number, proportions: Record<string, number> = {}) {
  const usual = fitShape(model, wanted, tape, 1, upperArm, proportions);
  // Out of range: all the weight there is, the belly, or a measurement target at its limit (where the shape distorts).
  const outOfRange = usual.size >= 1 || Object.entries(usual.shape.measures).some(([name, value]) => (name === BELLY ? value > 0 : name !== UPPER_ARM && Math.abs(value) >= MEASURE_LIMIT - 1e-6));
  const { shape } = outOfRange ? fitShape(model, wanted, tape, SIZE_LIMIT, upperArm, proportions) : usual;
  const positions = composeBody(model, shapeWeights(shape));
  const { measurements, landmarks } = measureBody(model, positions, tape);
  const stretch = wanted.height / measurements.height;
  for (let i = 1; i < positions.length; i += 3) positions[i] = landmarks.floorY + (positions[i] - landmarks.floorY) * stretch;
  return { shape, positions, ...measureBody(model, positions, tape) };
}
