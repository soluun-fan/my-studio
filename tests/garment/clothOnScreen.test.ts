import { expect, it, vi } from "vitest";
import { ClothOnScreen } from "@/app/(main)/studio/_features/ClothOnScreen";
import type { LiveClothLink } from "@/app/(main)/studio/_features/LiveClothLink";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { MannequinSettings } from "@/types/garment3d";

const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const fakeLink = () => ({ stop: vi.fn() }) as unknown as LiveClothLink;

// 2026-12-24: «Дахин оёх» pressed at 6/7 left the old run sewing on to 7/7, and the new one then took its place at 1/7.
it("a run about to be replaced halts, and stays drawn", () => {
  const screen = new ClothOnScreen(), run = fakeLink();
  screen.show(run);
  screen.freeze();
  expect(run.stop).toHaveBeenCalled();
  expect(screen.shown).toBe(run);
});

it("a garment at rest, kept to go back to, stays live", () => {
  const screen = new ClothOnScreen(), rested = fakeLink();
  screen.show(rested);
  screen.keep(rested, DEFAULT_SPEC, FORM);
  screen.freeze();
  expect(rested.stop).not.toHaveBeenCalled();
});
