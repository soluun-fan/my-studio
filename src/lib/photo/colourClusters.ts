/** Rounds of k-means: colour groups settle in a handful. */
const ROUNDS = 10;

const gap = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/**
 * Groups colours (RGB) round `count` centres by k-means, started from evenly spaced shares of the colours sorted by lightness, so
 * the same pixels always give the same groups. Returns each group's mean colour and size, and which group each colour joined.
 */
export function colourClusters(colours: number[][], count: number): { centres: number[][]; sizes: number[]; groupOf: Int32Array } {
  const groupOf = new Int32Array(colours.length);
  if (colours.length === 0) return { centres: [], sizes: [], groupOf };
  const byLight = [...colours].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  let centres = Array.from({ length: count }, (_, k) => byLight[Math.floor(((k + 0.5) / count) * byLight.length)]);
  let sizes = centres.map(() => 0);
  for (let round = 0; round < ROUNDS; round++) {
    const sums = centres.map(() => [0, 0, 0]);
    sizes = centres.map(() => 0);
    colours.forEach((colour, i) => {
      let best = 0;
      for (let k = 1; k < centres.length; k++) if (gap(colour, centres[k]) < gap(colour, centres[best])) best = k;
      groupOf[i] = best;
      sizes[best]++;
      for (let c = 0; c < 3; c++) sums[best][c] += colour[c];
    });
    centres = sums.map((sum, k) => (sizes[k] ? sum.map((value) => value / sizes[k]) : centres[k]));
  }
  return { centres, sizes, groupOf };
}
