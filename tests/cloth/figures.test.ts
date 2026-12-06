import { describe, expect, it } from "vitest";
import { BODY_PROPORTION, DEFAULT_SPEC } from "@/lib/constants";
import { projectBodyCollision } from "@/lib/cloth/projectBodyCollision";
import { bodyLegRigs } from "@/app/(main)/studio/_features/bodyLegRigs";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import { crossSectionGirth } from "@/app/(main)/studio/_features/crossSectionGirth";
import { torsoPoint } from "@/app/(main)/studio/_features/torsoPoint";

const { measurements } = DEFAULT_SPEC;

describe("mannequin figures", () => {
  it("keeps the original dress form as the male form", () => {
    expect(bodyProfile(measurements, 0.6, { kind: "form", gender: "male" })).toEqual(bodyProfile(measurements, 0.6));
    expect(bodyProfile(measurements, 0.6).relief).toBeUndefined();
  });

  it.each([80, 96, 120])("sizes the female form so the girth over the bust is the chest girth (%i cm chest)", (chest) => {
    const female = bodyProfile({ ...measurements, chest }, 0.6, { kind: "form", gender: "female" });
    const plain = bodyProfile({ ...measurements, chest }, 0.6);
    const bust = female.relief![0];
    expect(crossSectionGirth(female, bust.y)).toBeCloseTo(crossSectionGirth(plain, plain.armpitY), 2);
    // The bust stands forward of the chest wall between the breasts.
    expect(torsoPoint(female, bust.theta, bust.y)[2]).toBeGreaterThan(torsoPoint(female, 0, bust.y)[2] + 0.01);
    expect(female.shoulder.a).toBeLessThan(plain.shoulder.a);
  });

  it("gives the anatomical body shoulder blades, hips at the crotch, and legs down to the floor", () => {
    const body = bodyProfile(measurements, 0.6, { kind: "body", gender: "male" });
    expect(body.relief!.some((bump) => Math.abs(bump.theta) > Math.PI / 2)).toBe(true);
    expect(body.hemY).toBeCloseTo(body.neckY * BODY_PROPORTION.crotch + 0.03, 6);
    const legs = bodyLegRigs(body);
    expect(legs.map((leg) => Math.sign(leg.joint.x))).toEqual([-1, 1]);
    for (const leg of legs) {
      expect(leg.wrist.y).toBeLessThan(0.1);
      expect(leg.joint.y).toBeGreaterThan(body.hemY);
    }
  });

  it("pushes cloth off the bust along its surface, not sideways", () => {
    const female = bodyProfile(measurements, 0.6, { kind: "form", gender: "female" });
    const bust = female.relief![0];
    // Inside the breast, at its fullest point: comes out in front of it.
    const inside = Float64Array.from(torsoPoint(female, bust.theta, bust.y, 0.97));
    expect(projectBodyCollision(inside, 0, female)).toBe(true);
    expect(inside[2]).toBeGreaterThan(torsoPoint(female, bust.theta, bust.y)[2]);
    // On the upper slope of the breast: the push leans upward, the way the surface faces.
    const slope = Float64Array.from(torsoPoint(female, bust.theta, bust.y + bust.up * 0.6, 0.99));
    const before = slope[1];
    projectBodyCollision(slope, 0, female);
    expect(slope[1]).toBeGreaterThan(before);
  });
});
