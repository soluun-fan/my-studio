import { describe, expect, it } from "vitest";
import { VIEWER } from "@/lib/constants";
import { figureLadder } from "@/lib/mannequin/figureLadder";
import { hemLengthCm } from "@/lib/pattern/hemLengthCm";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { hemOnLadder } from "@/lib/photo/hemOnLadder";
import { photoMeasures } from "@/lib/photo/photoMeasures";
import { measuredSpec } from "@/app/(main)/studio/_features/measuredSpec";
import { readHemParams } from "@/app/(main)/studio/_features/readHemParams";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { PhotoPose } from "@/types/photo";

/** A person facing the camera in a 1000 px tall photo: shoulders at 200, hip joints 500, knees 750, ankles 950 px down. */
function personAt(scale = 1, shift = 0, mirror = false): PhotoPose {
  const at = (x: number, y: number) => ({ x: (mirror ? 500 - x : x) * scale + shift, y: y * scale + shift, visibility: 0.95 });
  return {
    shoulderL: at(320, 200), shoulderR: at(180, 200), elbowL: at(340, 350), elbowR: at(160, 350), wristL: at(350, 480), wristR: at(150, 480),
    hipL: at(290, 500), hipR: at(210, 500), kneeL: at(290, 750), kneeR: at(210, 750), ankleL: at(290, 950), ankleR: at(210, 950),
  };
}
const SPEC = { ...DEFAULT_SPEC, kind: "dress" as const, measurements: { ...DEFAULT_SPEC.measurements, length: 105 } };

describe("photo lengths: the hem placed on the wearer's own body", () => {
  it("a hem 40% of the way from knee to ankle reads as that, whatever the photo's size, place or side", () => {
    for (const [scale, shift, mirror] of [[1, 0, false], [2, 0, false], [0.5, 37, false], [1, 0, true]] as const) {
      const height = 1000 * scale + shift;
      const measures = photoMeasures(personAt(scale, shift, mirror), 830 * scale + shift, null, height);
      expect(measures.quality).toBeNull();
      expect(measures.hem?.rung).toBe("knee");
      expect(measures.hem?.share).toBeCloseTo(0.4, 6);
    }
  });

  it("no length when the body leans, is turned, is hidden, or the hem is cut off by the frame", () => {
    const pose = personAt();
    expect(photoMeasures({ ...pose, hipL: { ...pose.hipL, x: 450 }, hipR: { ...pose.hipR, x: 370 } }, 830, null, 1000).quality).toBe("leaning");
    expect(photoMeasures({ ...pose, shoulderL: { ...pose.shoulderL, x: 260 }, shoulderR: { ...pose.shoulderR, x: 240 } }, 830, null, 1000).quality).toBe("turned");
    expect(photoMeasures({ ...pose, hipR: { ...pose.hipR, visibility: 0.1 } }, 830, null, 1000).quality).toBe("unseen_body");
    expect(photoMeasures(pose, 990, null, 1000).quality).toBe("hem_cut_off");
  });

  it("knees and ankles under a long garment still count; ones the frame cuts off come from the figure's proportions", () => {
    const pose = personAt();
    const hidden = { ...pose, kneeL: { ...pose.kneeL, visibility: 0.1 }, kneeR: { ...pose.kneeR, visibility: 0.1 }, ankleL: { ...pose.ankleL, visibility: 0.1 }, ankleR: { ...pose.ankleR, visibility: 0.1 } };
    expect(photoMeasures(hidden, 900, null, 1000).hem).toEqual({ rung: "knee", share: 0.75 });
    // Ankles at 950 are outside a 900 px photo: the knee→ankle span is the hip→knee one (250 px) × 1.02.
    const cut = photoMeasures(hidden, 810, null, 900).hem;
    expect(cut?.rung).toBe("knee");
    expect(cut?.share).toBeCloseTo(60 / 255, 5);
  });

  it("below the last joint the photo shows, at most one span is taken from the figure's proportions; below the ankles is floor", () => {
    expect(hemOnLadder({ shoulder: 200, hipJoint: 500 }, 700)?.share).toBeCloseTo(200 / (300 * 0.875), 5);
    expect(hemOnLadder({ shoulder: 200, hipJoint: 500 }, 800)).toBeNull();
    expect(hemOnLadder({ shoulder: 200, hipJoint: 500, knee: 750, ankle: 950 }, 980)).toEqual({ rung: "ankle", share: 1, isFloor: true });
    expect(hemOnLadder({ shoulder: 200, hipJoint: 500 }, 150)).toBeNull();
  });

  it("on the figure, a lower hem is a longer garment, and a hem at the knee is the neck point's height above the knee", () => {
    const ladder = figureLadder(SPEC.measurements, "female");
    expect(hemLengthCm("dress", { rung: "knee", share: 0 }, ladder)).toBeCloseTo((VIEWER.neckY - ladder.rungs.knee) * 100, 6);
    const lengths = [0, 0.25, 0.5, 0.75, 1].map((share) => hemLengthCm("dress", { rung: "hipJoint", share }, ladder));
    lengths.slice(1).forEach((length, k) => expect(length).toBeGreaterThan(lengths[k]));
    expect(hemLengthCm("skirt", { rung: "knee", share: 0 }, ladder)).toBeLessThan(hemLengthCm("dress", { rung: "knee", share: 0 }, ladder));
  }, 60000);

  it("the link carries the hem to the studio, which keeps the length inside the garment's range", () => {
    const params = Object.fromEntries(new URL(studioSpecHref(SPEC, undefined, true, [], { hem: { rung: "knee", share: 0.4 }, sleeveAt: null }), "http://uran.test").searchParams);
    const hem = readHemParams(params);
    expect(hem).toEqual({ rung: "knee", share: 0.4 });
    const spec = measuredSpec(readSpecParams(params)!, hem!, null);
    expect(spec.measurements.length).toBeGreaterThanOrEqual(80);
    expect(spec.measurements.length).toBeLessThanOrEqual(140);
    expect(spec.measurements.length % 0.5).toBe(0);
    expect(readHemParams({ hemRung: "elbow", hemShare: "0.3" })).toBeNull();
    expect(readHemParams({ hemRung: "floor", hemShare: "1" })).toEqual({ rung: "ankle", share: 1, isFloor: true });
  }, 60000);
});
