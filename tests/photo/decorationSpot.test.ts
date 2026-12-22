import { describe, expect, it } from "vitest";
import { decorationSpot } from "@/lib/photo/decorationSpot";
import type { DecorationFrame } from "@/types/photoDecoration";

/** Someone facing the camera in a 1000 × 1500 photo: their own left joints on the photo's right. */
const FACING: DecorationFrame = {
  aspect: 1000 / 1500,
  joints: {
    shoulderL: { x: 0.62, y: 0.25 }, shoulderR: { x: 0.38, y: 0.25 }, elbowL: { x: 0.66, y: 0.4 }, elbowR: { x: 0.34, y: 0.4 },
    wristL: { x: 0.67, y: 0.52 }, wristR: { x: 0.33, y: 0.52 }, hipL: { x: 0.58, y: 0.55 }, hipR: { x: 0.42, y: 0.55 },
  },
  top: null,
  hem: 0.6,
};
/** The same person seen from behind: their left joints on the photo's left. */
const BEHIND: DecorationFrame = { ...FACING, joints: Object.fromEntries(Object.entries(FACING.joints).map(([name, { x, y }]) => [name, { x: 1 - x, y }])) as DecorationFrame["joints"] };
/** Half the shoulders, in the photo's units: 0.12 of its width. */
const CM = 19 / (0.12 * FACING.aspect);

describe("a decoration boxed on a photo, found on the body (D-82)", () => {
  it("on the photo's right of a facing wearer is on their left chest, cm from the centre line at the shoulders' scale", () => {
    const spot = decorationSpot(FACING, { left: 0.53, top: 0.3, right: 0.57, bottom: 0.34 })!;
    expect(spot.region).toBe("front");
    expect(spot.side).toBe("left");
    expect(spot.acrossCm).toBeCloseTo(0.05 * FACING.aspect * CM, 1);
    expect(spot.widthCm).toBeCloseTo(0.04 * FACING.aspect * CM, 1);
    expect(spot.aspect).toBeCloseTo(0.04 / (0.04 * FACING.aspect), 3);
    // From the neck's base (a little above the shoulder joints) to the hem.
    const top = 0.25 - 0.12 * FACING.aspect * 0.12;
    expect(spot.downShare).toBeCloseTo((0.32 - top) / (0.6 - top), 3);
  });

  it("mirrors: the photo's left is the wearer's right; seen from behind it turns round", () => {
    const right = decorationSpot(FACING, { left: 0.43, top: 0.3, right: 0.47, bottom: 0.34 })!;
    expect(right.side).toBe("right");
    expect(right.acrossCm).toBeLessThan(-7);
    const back = decorationSpot(BEHIND, { left: 0.53, top: 0.3, right: 0.57, bottom: 0.34 }, "back")!;
    expect(back.region).toBe("back");
    expect(back.side).toBe("right");
  });

  it("on the middle of the chest is on the centre line, wherever the body leans", () => {
    const spot = decorationSpot(FACING, { left: 0.47, top: 0.4, right: 0.53, bottom: 0.46 })!;
    expect(Math.abs(spot.acrossCm)).toBeLessThan(0.01);
  });

  it("on an arm is on that sleeve, cm down the arm from the shoulder; the box's place beats the reader's word for the side", () => {
    const elbow = decorationSpot(FACING, { left: 0.65, top: 0.39, right: 0.67, bottom: 0.41 })!;
    expect(elbow.region).toBe("sleeve");
    expect(elbow.side).toBe("left");
    expect(elbow.downCm).toBeCloseTo(Math.hypot(0.04 * FACING.aspect, 0.15) * CM, 0);
    const named = decorationSpot(FACING, { left: 0.33, top: 0.3, right: 0.36, bottom: 0.33 }, "left_sleeve")!;
    expect(named.region).toBe("sleeve");
    expect(named.side).toBe("right");
  });

  it("a skirt starts at its own top; a box above it is at its top; no shoulders apart, no spot", () => {
    const skirt = decorationSpot({ ...FACING, top: 0.5, hem: 0.8 }, { left: 0.48, top: 0.62, right: 0.52, bottom: 0.68 })!;
    expect(skirt.downShare).toBeCloseTo(0.5, 3);
    expect(decorationSpot({ ...FACING, top: 0.5, hem: 0.8 }, { left: 0.48, top: 0.3, right: 0.52, bottom: 0.32 })!.downShare).toBe(0);
    const flat = { ...FACING, joints: { ...FACING.joints, shoulderL: FACING.joints.shoulderR } };
    expect(decorationSpot(flat, { left: 0.4, top: 0.3, right: 0.5, bottom: 0.4 })).toBeNull();
  });
});
