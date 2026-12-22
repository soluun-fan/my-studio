import { PerspectiveCamera } from "three";
import { describe, expect, it } from "vitest";
import { clayAlong } from "@/app/(main)/studio/_features/clayAlong";
import { clayPreview } from "@/app/(main)/studio/_features/clayPreview";
import { clayStep } from "@/app/(main)/studio/_features/clayStep";
import type { ClayCloth, ClayHold, ClayRange } from "@/types/shaping";

/** A tube of cloth 0.6 m tall (1.5 m down to 0.9 m), 0.15 m round its middle line, rings every 5 cm; and a sleeve hanging from 1.45 m. */
const ring = (y: number, radius = 0.15) => Array.from({ length: 16 }, (_, k) => [Math.cos((k * Math.PI) / 8) * radius, y, Math.sin((k * Math.PI) / 8) * radius]).flat();
const body: ClayCloth = { pieceId: "front", from: Float32Array.from(Array.from({ length: 13 }, (_, k) => ring(1.5 - k * 0.05)).flat()) };
const sleeve: ClayCloth = { pieceId: "sleeve", from: Float32Array.from([0.2, 1.45, 0, 0.22, 1.3, 0, 0.24, 1.15, 0]) };
const hold = (control: ClayHold["control"], y = 1.1): ClayHold => ({ control, grab: [0.15, y, 0], top: 1.5, bottom: 0.9, middle: [0, 0] });
const yOf = (points: Float32Array, i: number) => points[i * 3 + 1];
const radiusOf = (points: Float32Array, i: number) => Math.hypot(points[i * 3], points[i * 3 + 2]);
const LAST = 12 * 16;

describe("clayPreview: the cloth as the pattern would make it", () => {
  it("a longer garment drops its whole hem by the change, the shoulders stay, the sleeve is left alone", () => {
    const [after, sleeveAfter] = clayPreview([body, sleeve], hold({ kind: "length" }), 5);
    for (let k = 0; k < 16; k++) expect(yOf(after, LAST + k)).toBeCloseTo(0.85);
    expect(yOf(after, 0)).toBeCloseTo(1.5);
    expect([...sleeveAfter]).toEqual([...sleeve.from]);
  });
  it("a girth swells all round at its height by the change over 2π, and not far above or below", () => {
    const [after] = clayPreview([body], hold({ kind: "girth", key: "waist" }, 1.1), 6);
    const atWaist = 8 * 16;
    for (let k = 0; k < 16; k++) expect(radiusOf(after, atWaist + k) - 0.15).toBeCloseTo(0.06 / (2 * Math.PI));
    expect(radiusOf(after, 0)).toBeCloseTo(0.15);
    expect(radiusOf(after, LAST)).toBeCloseTo(0.15);
  });
  it("a wider hem flares out most at the hem and not at all from the hips up", () => {
    const [after] = clayPreview([body], hold({ kind: "hemWidth", pieces: ["front", "back"] }, 0.92), 10);
    expect(radiusOf(after, LAST) - 0.15).toBeCloseTo(0.1 / (2 * Math.PI));
    expect(radiusOf(after, 6 * 16)).toBeCloseTo(0.15);
  });
  it("a longer sleeve grows along itself, from nothing at the shoulder to the whole change at its end", () => {
    const [, after] = clayPreview([body, sleeve], hold({ kind: "sleeve" }, 1.2), 4);
    expect([...after.slice(0, 3)]).toEqual([...sleeve.from.slice(0, 3)]);
    const grown = Math.hypot(after[6] - 0.2, after[7] - 1.45, after[8]) - Math.hypot(0.04, 0.3, 0);
    expect(grown).toBeCloseTo(0.04);
  });
});

describe("clayStep: half centimetres, inside the limits", () => {
  const range: ClayRange = { value: 70, min: 60, max: 80, step: 0.5, floor: "body" };
  it("follows the drag in half-centimetre steps", () => {
    expect(clayStep(range, 1.3, 4)).toEqual({ value: 75, limit: null });
    expect(clayStep(range, 0.1, 1)).toEqual({ value: 70, limit: null });
  });
  it("stops at the size chart's end, and at the body going smaller", () => {
    expect(clayStep(range, 30, 1)).toEqual({ value: 80, limit: "range" });
    expect(clayStep(range, -30, 1)).toEqual({ value: 60, limit: "body" });
  });
});

describe("clayAlong: which way pulls for more", () => {
  const camera = new PerspectiveCamera();
  camera.position.set(0, 1.2, 3);
  camera.lookAt(0, 1.2, 0);
  camera.updateMatrixWorld();
  it("down for longer; sideways away from the middle for wider, on either side", () => {
    expect(clayAlong("down", camera, [0.1, 1, 0.1], [0, 0], 5)).toEqual([0, -1, 0]);
    expect(clayAlong("out", camera, [0.15, 1, 0], [0, 0], -5)[0]).toBeCloseTo(1);
    expect(clayAlong("out", camera, [-0.15, 1, 0], [0, 0], 5)[0]).toBeCloseTo(-1);
  });
  it("pressed on the middle, the way the finger first went", () => {
    expect(clayAlong("out", camera, [0, 1, 0.15], [0, 0], -3)[0]).toBeCloseTo(-1);
  });
});
