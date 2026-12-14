import type { DrapeState } from "@/types/drape";
import type { CutGarment } from "./cutGarment";

/** How much cloth (m round the finger) a hand takes hold of. */
const HANDFUL = 0.035;
/** A hand is far heavier than cloth: what it holds moves the cloth round it, not the other way about. */
const WEIGHT = 200;
/** Share of the way to the hand the cloth is drawn each substep, and the fastest (m/s) it is drawn. */
const FOLLOW = 0.25;
const FASTEST = 2.5;

/** A hand holding the cloth by a handful round one of the garment's loose points. */
export class ClothHand {
  /** Where the hand is (world m). */
  to: [number, number, number];
  private readonly particles: number[];
  private readonly offsets: number[];
  private readonly held: number;

  constructor(private readonly state: DrapeState, { first, panels }: CutGarment, point: number) {
    const p = state.positions, k = first.findLastIndex((start) => start <= point);
    const held = panels[k].particleOf[point - first[k]];
    this.held = held;
    const from = (v: number) => [0, 1, 2].map((axis) => p[v * 3 + axis] - p[held * 3 + axis]);
    this.particles = [...new Set(panels[k].particleOf)].filter((v) => Math.hypot(...from(v)) < HANDFUL);
    this.offsets = this.particles.flatMap(from);
    this.to = [p[held * 3], p[held * 3 + 1], p[held * 3 + 2]];
    for (const v of this.particles) state.inverseMass[v] /= WEIGHT;
  }

  /** Draws the held cloth towards the hand. It gets no speed from it, so cloth let go falls instead of being flung; the body still stops it in the substep after. */
  pull(dt: number): void {
    const { positions: p, previous: q } = this.state;
    this.particles.forEach((v, k) => {
      const way = [0, 1, 2].map((axis) => (this.to[axis] + this.offsets[k * 3 + axis] - p[v * 3 + axis]) * FOLLOW);
      const share = Math.min(1, (FASTEST * dt) / (Math.hypot(...way) || 1));
      for (let axis = 0; axis < 3; axis++) { p[v * 3 + axis] += way[axis] * share; q[v * 3 + axis] += way[axis] * share; }
    });
  }

  /** Lets go and leaves the handful pinned where it is (`ClothPins`): what it weighed without the hand, and the point it was held by. */
  pin() {
    return { particles: this.particles, inverseMass: this.particles.map((v) => this.state.inverseMass[v] * WEIGHT), centre: this.held };
  }

  letGo(): void {
    for (const v of this.particles) this.state.inverseMass[v] *= WEIGHT;
  }
}
