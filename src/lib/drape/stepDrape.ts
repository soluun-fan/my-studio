import { collideWithForm } from "@/lib/cloth/collideWithForm";
import type { ClothForm } from "@/types/cloth";
import type { DrapeState } from "@/types/drape";
import { DRAPE_SEWING_SECONDS } from "@/lib/constants";
import { calmChatter } from "./calmChatter";
import { solveGrain } from "./solveGrain";
import { pullThreads } from "./pullThreads";
import { settleContact } from "./settleContact";
import { solveHinge } from "./solveHinge";
import { lookForCrossings } from "./lookForCrossings";
import { solveBandSeams } from "./solveBandSeams";
import { solveConstructionStitches } from "./solveConstructionStitches";
import { solveBandContact } from "./solveBandContact";
import { solveSolids } from "./solveSolids";
import { pushByPressure } from "./pushByPressure";
import { solveElasticEdges } from "./solveElasticEdges";
import { wrapBelt } from "./wrapBelt";
import { solveTacks } from "./solveTacks";
import { FORM_FRICTION } from "./formFriction";

const GRAVITY = 9.81;
/** Hardest (m/s²) cloth is ever sped up or slowed down. */
const HARDEST_PULL = 150;
/** Stretch-limit sweeps per substep: cheap, and they carry the shoulders' hold further down the cloth each substep. */
const LIMIT_SWEEPS = 2;
/**
 * Share of a tie's excess taken back each substep. Gravity adds 0.02 mm a substep, so a tenth holds the weight to a fraction of a
 * millimetre; taken back whole, ties fought the body wherever it stretches the cloth (the armhole) and tore at the triangles beside it.
 */
const TIE_FIRMNESS = 0.1;
/** Belts follow the cloth under them every so many substeps. */
const WRAP_EVERY = 4;
/** Crossings are looked for every so many substeps, and less often while there are none. */
const UNTANGLE_EVERY = 12;
const LOOK_EVERY = 36;

/**
 * One contact without bounce and with static/kinetic friction: the push-out depth limits how far the point may slide this substep.
 * Below `held` × depth it does not slide at all; past it, it slips, slowed by `sliding` × depth (J4; the same when not told apart).
 */
function rub(p: Float64Array, q: Float64Array, i: number, bx: number, by: number, bz: number, held: number, sliding = held) {
  const nx = p[i] - bx, ny = p[i + 1] - by, nz = p[i + 2] - bz;
  const depth = Math.sqrt(nx * nx + ny * ny + nz * nz);
  if (depth < 1e-12) return;
  const mx = p[i] - q[i], my = p[i + 1] - q[i + 1], mz = p[i + 2] - q[i + 2];
  const along = (mx * nx + my * ny + mz * nz) / depth;
  const tx = mx - (along * nx) / depth, ty = my - (along * ny) / depth, tz = mz - (along * nz) / depth;
  const slide = Math.sqrt(tx * tx + ty * ty + tz * tz);
  const keep = slide < held * depth ? 1 : (sliding * depth) / slide;
  // Undo the slide itself (Macklin et al. 2014), not only its velocity: otherwise the cloth creeps over the form.
  p[i] -= tx * keep; p[i + 1] -= ty * keep; p[i + 2] -= tz * keep;
  if (along <= 0) return;
  // Cloth does not bounce: being pushed out moves the point but gives it no speed away from the form.
  q[i] += (along * nx) / depth; q[i + 1] += (along * ny) / depth; q[i + 2] += (along * nz) / depth;
}

/**
 * One XPBD substep with a single constraint pass (Macklin et al. 2019, "Small Steps"): many short substeps converge
 * better than many iterations of one long step. Triangles hold their flat shape (stretch stiff, shear and
 * compression soft), hinges resist bending, then each point is
 * pushed out of the form and its arms with friction.
 */
export function stepDrape(state: DrapeState, form: ClothForm, dt: number) {
  const { positions: p, previous: q, moved, inverseMass: w, hinges } = state;
  // Smoothstep from the arranged lengths to the pattern's: no edge snaps, so nothing is flung or tangled.
  const sewn = Math.min(1, state.elapsed / (state.drawSeconds ?? DRAPE_SEWING_SECONDS));
  const toFlat = sewn * sewn * (3 - 2 * sewn);
  const count = w.length;
  state.chatter.last.set(p);
  const keep = Math.exp(-state.fabric.damping * dt);
  const hardest = HARDEST_PULL * dt * dt;
  const fall = GRAVITY * state.weight * dt * dt;
  for (let v = 0; v < count; v++) {
    if (w[v] === 0) continue;
    const i = v * 3;
    const mx = p[i] - q[i], my = p[i + 1] - q[i + 1], mz = p[i + 2] - q[i + 2];
    // Cloth never turns back 720 times a second, nor is it jerked at 15 g: a point that is, is caught between two
    // constraints, and must not carry that on as momentum.
    const jx = mx - moved[i], jy = my - moved[i + 1], jz = mz - moved[i + 2];
    const jerk = Math.sqrt(jx * jx + jy * jy + jz * jz);
    const carried = mx * moved[i] + my * moved[i + 1] + mz * moved[i + 2] < 0 ? 0 : jerk > hardest ? (keep * hardest) / jerk : keep;
    moved[i] = mx; moved[i + 1] = my; moved[i + 2] = mz;
    q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2];
    p[i] += mx * carried; p[i + 1] += my * carried; p[i + 2] += mz * carried;
    p[i + 1] -= fall;
  }
  pushByPressure(state, dt);
  const inverseStep = 1 / (dt * dt);
  const { grain } = state, triangleCount = grain.triangles.length / 3;
  // Passes pull the cloth to its true length, tightly: only once it is free of crossings, or they lock the tangle in (J1).
  const grainPasses = state.contact.isFirm ? state.grainPasses ?? 1 : 1;
  const grainHeld = grainPasses > 1 ? new Float64Array(triangleCount * 3) : undefined;
  for (let pass = 0; pass < grainPasses; pass++) for (let t = 0; t < triangleCount; t++) solveGrain(p, w, grain, t, toFlat, inverseStep, false, grainHeld, pass > 0);
  // Stretch limit (Provot 1995) along each grain, swept from the top down.
  for (let sweep = 0; sweep < LIMIT_SWEEPS; sweep++) {
    // Contact is projected below. Locking its vertices here can make the two grain lengths incompatible
    // and send the remaining vertex arbitrarily far away, especially beside a dart or a stayed band.
    for (let k = 0; k < triangleCount; k++) solveGrain(p, w, grain, grain.limitOrder[k], toFlat, inverseStep, true);
  }
  for (const threads of [state.threads, state.stitches]) if (threads) pullThreads(p, w, threads, state.elapsed + dt);
  // Long range attachments: no particle may hang farther from the top than the flat cloth reaches (taut only).
  const { anchor, rest, start } = state.tethers;
  for (let v = 0; v < count; v++) {
    const a = anchor[v];
    if (a === v || w[v] === 0) continue;
    const reach = start[v] > rest[v] ? start[v] + (rest[v] - start[v]) * toFlat : rest[v];
    const i = v * 3, j = a * 3;
    const dx = p[i] - p[j], dy = p[i + 1] - p[j + 1], dz = p[i + 2] - p[j + 2];
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (distance <= reach) continue;
    const pull = (TIE_FIRMNESS * (distance - reach)) / distance;
    p[i] -= dx * pull; p[i + 1] -= dy * pull; p[i + 2] -= dz * pull;
  }
  const passes = state.bendPasses ?? 1;
  const held = passes > 1 ? new Float64Array(hinges.a.length) : null;
  for (let pass = 0; pass < passes; pass++) for (let h = 0; h < hinges.a.length; h++) {
    const total = solveHinge(p, w, hinges.a[h], hinges.b[h], hinges.c[h], hinges.d[h], hinges.compliance[h] * inverseStep, (hinges.restAngle?.[h] ?? 0) * toFlat, held ? held[h] : 0, hinges.buckle?.[h]);
    if (held) held[h] = total;
  }
  if (state.elastic) solveElasticEdges(p, w, state.elastic);
  solveTacks(state);
  const substep = Math.round(state.elapsed / dt);
  solveBandSeams(state, dt);
  const looks = substep % (state.contact.isTangled ? UNTANGLE_EVERY : LOOK_EVERY) === 0, atEnd = state.contact.isFirm && state.crossingsAtEnd;
  if (looks && !atEnd) lookForCrossings(state);
  // Solid pieces (D2) take back their own shape, then the body pushes them out like any cloth.
  if (state.solids) solveSolids(p, w, state.solids);
  for (let v = 0; v < count; v++) {
    if (w[v] === 0) continue;
    const i = v * 3;
    const bx = p[i], by = p[i + 1], bz = p[i + 2];
    const { onBody, onArm } = collideWithForm(p, i, form, state.isBodice[v] === 1, q, !state.threads);
    if (onBody || onArm) {
      // A fabric's own friction (J4) scales the form's and the skin's alike; the avatar's setting scales both.
      const grip = state.grip[v] * (form.friction ?? 1), surface = onArm ? FORM_FRICTION.arm : FORM_FRICTION.body;
      const { friction } = state;
      if (!friction) rub(p, q, i, bx, by, bz, surface * grip);
      else rub(p, q, i, bx, by, bz, surface * grip * (friction.static[v] / FORM_FRICTION.body), surface * grip * (friction.kinetic[v] / FORM_FRICTION.body));
    }
    // The body's push and its friction together hold the cloth up.
    if (state.load) for (let axis = 0; axis < 3; axis++) state.load[i + axis] += p[i + axis] - [bx, by, bz][axis];
  }
  if (state.belts && substep % WRAP_EVERY === 0) for (const belt of state.belts) wrapBelt(p, belt);
  settleContact(state, form);
  solveConstructionStitches(state, form, dt);
  solveBandContact(state, form);
  calmChatter(state);
  if (looks && atEnd) lookForCrossings(state);
  state.elapsed += dt;
}
