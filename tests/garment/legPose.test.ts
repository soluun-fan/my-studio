import { describe, expect, it } from "vitest";
import { mannequinSettingsSchema } from "@/app/(main)/studio/_features/mannequinSettingsSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { LEG_POSE_RANGES } from "@/lib/mannequin/legPoseRanges";
import type { LegAngles, MannequinSettings } from "@/types/garment3d";

const STANDING: LegAngles = { hip: 0, spread: 0, knee: 0 };
const bodyOf = (legPose?: MannequinSettings["legPose"]) =>
  buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed", legPose } });
/** The lowest point of a leg (m): where its foot is. */
const footOf = ({ surface: { positions, parts } }: ReturnType<typeof bodyOf>, leg: "legLeft" | "legRight") => {
  let at = { x: 0, y: Infinity, z: 0 };
  for (let v = 0; v < parts.length; v++) if (parts[v] === leg && positions[v * 3 + 1] < at.y) at = { x: positions[v * 3], y: positions[v * 3 + 1], z: positions[v * 3 + 2] };
  return at;
};
/** The lowest point of the left leg once the right one is no lower: where the left heel or toes are, whichever went down. */
const leftOf = (legPose: MannequinSettings["legPose"]) => footOf(bodyOf(legPose), "legLeft");

describe("E1 leg posing (2026-12-17)", () => {
  const standing = bodyOf();

  it("standing legs posed by hand are the body as it stands", () => {
    const posed = bodyOf({ left: STANDING, right: STANDING });
    const most = posed.surface.positions.reduce((far, value, i) => Math.max(far, Math.abs(value - standing.surface.positions[i])), 0);
    expect(most).toBeLessThan(1e-9);
  }, 60000);

  it("a thigh swung forward carries its foot forward and up, the other leg and the hips stay", () => {
    const posed = bodyOf({ left: { hip: 15, spread: 0, knee: 0 }, right: STANDING });
    const [before, after] = [footOf(standing, "legLeft"), footOf(posed, "legLeft")];
    expect(after.z - before.z).toBeGreaterThan(0.15);
    expect(after.y - before.y).toBeGreaterThan(0.01);
    const [right, rightBefore] = [footOf(posed, "legRight"), footOf(standing, "legRight")];
    expect(Math.hypot(right.x - rightBefore.x, right.y - rightBefore.y, right.z - rightBefore.z)).toBeLessThan(0.005);
    expect(posed.landmarks.waistY).toBeCloseTo(standing.landmarks.waistY, 3);
  }, 60000);

  it("a spread leg goes out to its own side, and a bent knee takes the foot back and up", () => {
    const [left, right] = [footOf(standing, "legLeft"), footOf(standing, "legRight")];
    const spread = footOf(bodyOf({ left: { hip: 0, spread: 15, knee: 0 }, right: { hip: 0, spread: 15, knee: 0 } }), "legLeft");
    expect(Math.sign(left.x - right.x) * (spread.x - left.x)).toBeGreaterThan(0.15);
    const bent = leftOf({ left: { hip: 0, spread: 0, knee: 20 }, right: STANDING });
    expect(bent.y - left.y).toBeGreaterThan(0.01);
    expect(bent.z).toBeLessThan(left.z - 0.08);
  }, 60000);

  it("angles past the controls' range are held to it, and the project file refuses them", () => {
    const { hip, knee } = LEG_POSE_RANGES;
    const most = leftOf({ left: { hip: hip.max, spread: 0, knee: 0 }, right: STANDING });
    const past = leftOf({ left: { hip: 200, spread: 0, knee: 0 }, right: STANDING });
    expect(past).toEqual(most);
    const settings = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
    expect(mannequinSettingsSchema.safeParse({ ...settings, legPose: { left: { hip: 10, spread: 10, knee: knee.max }, right: STANDING } }).success).toBe(true);
    expect(mannequinSettingsSchema.safeParse({ ...settings, legPose: { left: { hip: 10, spread: 10, knee: knee.max + 10 }, right: STANDING } }).success).toBe(false);
  }, 60000);
});
