/** Steeper than this a wave would fold onto itself; steps over a wave's length. */
const STEEPEST = 7, STEPS = 48;

/** One wave of a gathered strip: `rise` is its height (share of the wave's length), `at(share)` the phase (0 … 1) reached after that share of its cloth. */
export type Ripple = { rise: number; at: (share: number) => number };

const lengths = (steepness: number): number[] => {
  const walked = [0];
  for (let k = 0; k < STEPS; k++) walked.push(walked[k] + Math.hypot(1, steepness * Math.sin((2 * Math.PI * (k + 0.5)) / STEPS)) / STEPS);
  return walked;
};

/**
 * The wave (1 − cos) that takes up `fullness` times its own length of cloth, for laying a gathered strip out unstretched round a shorter
 * edge: found by halving, since a wave's length has no closed form. Flat when there is no fullness to take up.
 */
export function rippleTable(fullness: number): Ripple {
  if (fullness < 1.01) return { rise: 0, at: (share) => share };
  let [low, high] = [0, STEEPEST];
  for (let k = 0; k < 24; k++) { const middle = (low + high) / 2; if (lengths(middle)[STEPS] < fullness) low = middle; else high = middle; }
  const walked = lengths(high), total = walked[STEPS];
  return {
    rise: high / (2 * Math.PI),
    at: (share) => {
      const wanted = share * total;
      let k = 1;
      while (k < STEPS && walked[k] < wanted) k++;
      return (k - 1 + (wanted - walked[k - 1]) / (walked[k] - walked[k - 1])) / STEPS;
    },
  };
}
