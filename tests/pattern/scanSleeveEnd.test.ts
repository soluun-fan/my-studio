import { describe, expect, it } from "vitest";
import { figureLadder } from "@/lib/mannequin/figureLadder";
import { sleeveLengthCm } from "@/lib/pattern/sleeveLengthCm";
import { scanSleeveEnd } from "@/lib/photo/scanSleeveEnd";
import { measuredSpec } from "@/app/(main)/studio/_features/measuredSpec";
import { readSleeveParam } from "@/app/(main)/studio/_features/readSleeveParam";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { Chroma, PhotoPose, Swatch } from "@/types/photo";

type Colour = [number, number, number];
const BEIGE: Colour = [232, 220, 190], SKIN: Colour = [200, 170, 150], BACKDROP: Colour = [240, 240, 240];
const chroma = ([r, g, b]: Colour): Chroma => ({ red: r / (r + g + b + 1), green: g / (r + g + b + 1), sum: r + g + b + 1 });
const SWATCH: Swatch = { reference: chroma(BEIGE), tolerance: 0.012 };

/** Two straight arms hanging at x 40 and 160 from shoulders at row 50, elbows at 150, wrists at 250; sleeves down to `sleeveRow`. */
function picture(sleeveRow: number, sleeve: Colour = BEIGE) {
  const width = 200, height = 300, data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isArm = (Math.abs(x - 40) <= 8 || Math.abs(x - 160) <= 8) && y >= 40;
      const [r, g, b] = isArm ? (y < sleeveRow ? sleeve : SKIN) : BACKDROP;
      data.set([r, g, b, 255], (y * width + x) * 4);
    }
  }
  return { data, width, height };
}

const at = (x: number, y: number, visibility = 1) => ({ x, y, visibility });
const POSE: PhotoPose = {
  shoulderL: at(160, 50), shoulderR: at(40, 50), elbowL: at(160, 150), elbowR: at(40, 150), wristL: at(160, 250), wristR: at(40, 250),
  hipL: at(130, 200), hipR: at(70, 200), kneeL: at(130, 260), kneeR: at(70, 260), ankleL: at(130, 299), ankleR: at(70, 299),
};

describe("the sleeve end followed down the arm", () => {
  it("finds a short, an elbow and a three-quarter sleeve where they end (0 shoulder, 1 elbow, 2 wrist)", () => {
    for (const [row, along] of [[90, 0.4], [150, 1], [200, 1.5]] as const) expect(scanSleeveEnd(picture(row), POSE, SWATCH)).toBeCloseTo(along, 1);
  });

  it("a forearm of the garment's own colour is a long sleeve; a bare arm from the shoulder is sleeveless", () => {
    expect(scanSleeveEnd(picture(300), POSE, SWATCH)).toBe(2);
    expect(scanSleeveEnd(picture(0), POSE, SWATCH)).toBe(0);
  });

  it("an arm the pose model cannot see is left out; with neither arm there is no sleeve end", () => {
    const hidden = { ...POSE, wristL: at(160, 250, 0.1) };
    expect(scanSleeveEnd(picture(150), hidden, SWATCH)).toBeCloseTo(1, 1);
    expect(scanSleeveEnd(picture(150), { ...hidden, wristR: at(40, 250, 0.1) }, SWATCH)).toBeNull();
  });
});

describe("the sleeve end turned into centimetres on the wearer's arm", () => {
  const ladder = figureLadder(DEFAULT_SPEC.measurements, "female");

  it("runs from the shoulder joint, past the elbow, to the wrist, and grows the further down the arm", () => {
    expect(sleeveLengthCm(0, ladder)).toBe(0);
    expect(sleeveLengthCm(1, ladder)).toBeCloseTo(ladder.arm.upper * 100, 5);
    // Reaching the wrist, the sleeve may go on over the hand: the studio's long sleeve.
    expect(sleeveLengthCm(2, ladder)).toBe(Math.max(58, (ladder.arm.upper + ladder.arm.fore) * 100));
    const lengths = [0.2, 0.6, 1, 1.4, 1.8, 2].map((along) => sleeveLengthCm(along, ladder));
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
    expect(ladder.arm.upper).toBeGreaterThan(0.2);
    expect(ladder.arm.upper).toBeLessThan(0.35);
  });

  it("the link carries it to the studio; a skirt has no sleeve to set", () => {
    const sleeveAt = readSleeveParam({ sleeveAt: "1.5" });
    expect(sleeveAt).toBe(1.5);
    expect(readSleeveParam({ sleeveAt: "3" })).toBeNull();
    const tee = measuredSpec(DEFAULT_SPEC, null, sleeveAt);
    expect(tee.measurements.sleeve).toBe(Math.round(sleeveLengthCm(1.5, ladder) * 2) / 2);
    expect(tee.measurements.length).toBe(DEFAULT_SPEC.measurements.length);
    const skirt = { ...DEFAULT_SPEC, kind: "skirt" as const };
    expect(measuredSpec(skirt, null, sleeveAt).measurements.sleeve).toBe(DEFAULT_SPEC.measurements.sleeve);
  });
});
