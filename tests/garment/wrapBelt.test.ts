import { describe, expect, it } from "vitest";
import { wrapBelt } from "@/lib/drape/wrapBelt";
import type { TautBelt } from "@/types/belt3d";

// A belt is a taut band round the cloth under it (owner, 2026-12-22: it lay under the deel). Here round a gathered tube: a wavy oval 24 × 18 cm.
const ROUND = 240, ROWS = 21, ALONG = 97;
const wave = (k: number) => 1 - 0.08 * (1 + Math.sin(k * 0.6)) / 2;
const cloth = Array.from({ length: ROWS }, (_, row) => Array.from({ length: ROUND }, (_, k) => {
  const turn = (k / ROUND) * 2 * Math.PI;
  return [0.12 * wave(k) * Math.sin(turn), 1 + (row - 10) * 0.01, 0.09 * wave(k) * Math.cos(turn)];
}).flat()).flat();
const count = ROUND * ROWS;

function tied(longest: number) {
  const up = Array.from({ length: ALONG * 3 }, (_, k) => (Math.floor(k / ALONG) - 1) * 0.02);
  const p = Float64Array.from([...cloth, ...new Array(ALONG * 9).fill(0)]), under = Uint32Array.from({ length: count }, (_, v) => v);
  const belt: TautBelt = {
    key: "belt",
    points: Uint32Array.from(up, (_, k) => count + k), along: Float64Array.from(up, (_, k) => (k % ALONG) / (ALONG - 1)), up: Float64Array.from(up),
    under, tied: under, half: 0.02, longest, reach: new Float64Array(0),
  };
  return { p, belt };
}
const lengthOf = (p: Float64Array) => Array.from({ length: ALONG - 1 }, (_, k) => (count + k) * 3).reduce((sum, i) => sum + Math.hypot(p[i + 3] - p[i], p[i + 5] - p[i + 2]), 0);

describe("wrapBelt", () => {
  it("lies outside all the cloth it goes round, level, its ends together", () => {
    const { p, belt } = tied(1);
    wrapBelt(p, belt);
    for (const v of belt.points) expect(Math.hypot(p[v * 3] / 0.12, p[v * 3 + 2] / 0.09)).toBeGreaterThan(1);
    expect(Array.from(belt.points, (v) => p[v * 3 + 1] - 1).every((y, k) => Math.abs(y - belt.up[k]) < 1e-9)).toBe(true);
    const first = count * 3, last = (count + ALONG - 1) * 3;
    expect(Math.hypot(p[first] - p[last], p[first + 2] - p[last + 2])).toBeLessThan(1e-9);
    expect(p[first + 2], "closed at the back").toBeLessThan(-0.08);
  });

  it("is pulled in to its length, a little at a time", () => {
    const { p, belt } = tied(0.6);
    wrapBelt(p, belt);
    const loose = lengthOf(p);
    wrapBelt(p, belt);
    expect(loose - lengthOf(p)).toBeLessThan(0.003);
    for (let k = 0; k < 400; k++) wrapBelt(p, belt);
    expect(loose).toBeGreaterThan(0.65);
    expect(lengthOf(p)).toBeLessThan(0.64);
  });
});
