import type { DrapeState } from "@/types/drape";

/** Share of each new step in a point's remembered travel: it looks back over about 36 substeps, a twentieth of a second. */
const MEMORY = 1 / 36;
/** A point whose net travel is below this share of its path is going round in circles; cloth that swings or falls stays near 1. */
const RETRACING = 0.7;
/** Shortest share of its step such a point still takes. */
const LEAST = 0.25;

/**
 * Stops points that go round in circles. Where taut cloth is drawn into a crease of the body and pushed out again every substep,
 * a point can repeat the same two or three steps of a millimetre for ever. Averaging such a cycle with where the point already was
 * (a Krasnoselskii–Mann iteration) makes it settle in the middle. `last`: where the points were when this substep began.
 */
export function calmChatter({ positions: p, inverseMass: w, chatter: { last, drift, pace } }: DrapeState) {
  for (let v = 0; v < w.length; v++) {
    if (w[v] === 0) continue;
    const i = v * 3;
    const x = p[i] - last[i], y = p[i + 1] - last[i + 1], z = p[i + 2] - last[i + 2];
    drift[i] += (x - drift[i]) * MEMORY; drift[i + 1] += (y - drift[i + 1]) * MEMORY; drift[i + 2] += (z - drift[i + 2]) * MEMORY;
    pace[v] += (Math.sqrt(x * x + y * y + z * z) - pace[v]) * MEMORY;
    if (pace[v] < 1e-9) continue;
    const onward = Math.sqrt(drift[i] ** 2 + drift[i + 1] ** 2 + drift[i + 2] ** 2) / pace[v];
    if (onward >= RETRACING) continue;
    const share = LEAST + ((1 - LEAST) * onward) / RETRACING;
    p[i] = last[i] + x * share; p[i + 1] = last[i + 1] + y * share; p[i + 2] = last[i + 2] + z * share;
  }
}
