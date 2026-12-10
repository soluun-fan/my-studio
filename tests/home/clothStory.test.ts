import { describe, expect, it } from "vitest";
import { clothBase } from "@/app/(main)/(home)/_features/clothBase";
import { clothQuarters } from "@/app/(main)/(home)/_features/clothQuarters";
import { curlFold } from "@/app/(main)/(home)/_features/curlFold";
import { displayDepth } from "@/app/(main)/(home)/_features/displayDepth";
import { posePoint } from "@/app/(main)/(home)/_features/posePoint";
import { STORY_BEATS } from "@/app/(main)/(home)/_features/storyBeats";
import { storyState } from "@/app/(main)/(home)/_features/storyState";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";

const draft = draftDeel(DEEL_DEMO_INPUT);
const quarters = clothQuarters(draft);
const base = clothBase(quarters, 40);
const out = new Float32Array(3);

/** Pose every kept vertex at progress p; returns [x, y, z] in mm. */
const poseAll = (p: number) => {
  const state = storyState(p, 0);
  const points: number[][] = [];
  const kept = new Set(base.garment);
  for (const i of kept) {
    posePoint(base.pattern[i * 2], base.pattern[i * 2 + 1], base.depth[i], 0, state, 0, out, 0);
    points.push([out[0] * 1000, out[1] * 1000, out[2] * 1000]);
  }
  return points;
};

describe("landing cloth story (presentation only)", () => {
  it("a curl fold keeps the cloth's length along the fold", () => {
    const a: [number, number] = [0, 0];
    const b: [number, number] = [0, 0];
    for (const angle of [0.4, 1.6, Math.PI]) {
      for (let d = 1; d < 400; d += 7) {
        curlFold(d, 0, angle, 60, a);
        curlFold(d + 1, 0, angle, 60, b);
        expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(1, 2);
      }
    }
  });

  it("a closed hinge fold lays the moving part exactly behind", () => {
    const at: [number, number] = [0, 0];
    curlFold(300, 20, Math.PI, 0, at);
    expect(at[0]).toBeCloseTo(-300, 6);
    expect(at[1]).toBeCloseTo(-20, 6);
  });

  it("folded in four, the cloth covers only the drawn quarter (the deel's two folds)", () => {
    const [, folded] = STORY_BEATS.foldCentre;
    const points = poseAll(folded + 0.01);
    for (const [x, y] of points) {
      expect(x).toBeGreaterThan(-15); // the centre crease keeps 9 mm of thickness
      expect(y).toBeLessThan(5);
    }
  });

  it("opened, the cloth is flat and whole: front below the shoulder fold, back above", () => {
    const points = poseAll(STORY_BEATS.openShoulder[1] + 0.005);
    for (const [, , z] of points) expect(Math.abs(z)).toBeLessThan(1);
    expect(Math.min(...points.map(([, y]) => y))).toBeLessThan(-1200);
    expect(Math.max(...points.map(([, y]) => y))).toBeGreaterThan(1200);
  });

  it("worn, the back hangs behind the front and seams close (depth 0 on the seam)", () => {
    const points = poseAll(1);
    for (const [, y] of points) expect(y).toBeLessThan(5);
    for (const p of quarters.seam) expect(displayDepth(p.x, p.y, quarters.seam)).toBeCloseTo(0, 6);
    expect(Math.max(...points.map(([, , z]) => z))).toBeGreaterThan(80);
    expect(Math.min(...points.map(([, , z]) => z))).toBeLessThan(-80);
  });

  it("the same progress always gives the same cloth, so scrolling back reverses it", () => {
    expect(storyState(0.43, 0)).toEqual(storyState(0.43, 0));
    expect(storyState(0, 0).shoulder).toBe(0);
    expect(storyState(0.5, 0).shoulder).toBeCloseTo(Math.PI, 6);
  });
});
