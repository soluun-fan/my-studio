import { Color } from "three";

/** One hue from pale to dark: relaxed cloth to fully tight. The key draws the same steps (`.tightness-ramp` in globals.css). */
const STEPS = ["#fbeee8", "#f9bfa8", "#f2744f", "#c2331a", "#6e130a"].map((hex) => new Color(hex));

/** The colour of a tightness (0 … 1), written into `out` at `at`. */
export function tightnessColor(value: number, out: Float32Array, at: number): void {
  const place = Math.min(0.9999, Math.max(0, value)) * (STEPS.length - 1), step = Math.floor(place), share = place - step;
  const from = STEPS[step], to = STEPS[step + 1];
  out[at] = from.r + (to.r - from.r) * share;
  out[at + 1] = from.g + (to.g - from.g) * share;
  out[at + 2] = from.b + (to.b - from.b) * share;
}
