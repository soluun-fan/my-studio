import { expect, it } from "vitest";
import { DEFAULT_SPEC, VEST_STEP_SEWING } from "@/lib/constants";
import { cutLiveGarment } from "@/lib/garment/cutLiveGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { dressingForm } from "@/lib/mannequin/dressingForm";
import { mannequinOfMesh } from "@/lib/mannequin/mannequinOfMesh";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";

// Owner, 2026-12-23: «Амьдаар оёх» sews the хантааз as the Sewing tab's seven steps, one after the other; a step can be skipped on to the next.
it.skipIf(!VEST_STEP_SEWING)("a хантааз is sewn in its seven steps, in order, and a skip moves on one step", () => {
  const spec = applyGarmentKind(DEFAULT_SPEC, "vest");
  const wearer = wearerOf(spec, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" });
  const mannequin = mannequinOfMesh(meshOfMannequin(buildMannequin(wearer)));
  const { sewing, stages } = cutLiveGarment({ spec }, dressingForm(wearer, mannequin, mannequin));
  expect(stages).toHaveLength(7);
  // Each step with lines has points to draw them on.
  expect(stages!.slice(1).every(({ lines }) => lines.length > 0 && lines.every((line) => line.length > 1))).toBe(true);
  const order: number[] = [], moved = new Map<number, number>();
  let before: Float64Array | null = null;
  for (let step = sewing.next(); !step.done; step = sewing.next()) {
    const { index } = sewing.stage!;
    // A step's first frame still carries the substep that closed the one before it: count moves within a step only.
    if (order.at(-1) !== index) { order.push(index); before = null; }
    if (before) moved.set(index, Math.max(moved.get(index) ?? 0, ...step.value.positions.map((value, i) => Math.abs(value - before![i]))));
    before = step.value.positions.slice();
    if (index === 0 && order.length === 1) sewing.skip();
  }
  expect(order).toEqual([0, 1, 2, 3, 4, 5, 6]);
  // The facings', armholes' and hem's steps and the buttons' run the stitching only: the cloth stays where it is.
  for (const shown of [2, 3, 5, 6]) expect(moved.get(shown) ?? 0).toBe(0);
  // The shoulders and the side seams draw the cloth together.
  expect(moved.get(1)).toBeGreaterThan(0);
  expect(moved.get(4)).toBeGreaterThan(0);
}, 300_000);
