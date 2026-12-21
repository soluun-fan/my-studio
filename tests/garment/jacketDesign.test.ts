import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { StyleOptions } from "@/types/pattern";

// D-60: how the casual jacket is sewn for the 3D: every seam's two edges exist and are as long as each other, but for a rib's stretch and the head's ease (all of it above the notches).
const base = applyGarmentKind(DEFAULT_SPEC, "jacket");
const STYLES: Partial<StyleOptions>[] = [
  {}, { closure: "zip" }, { collar: "shirt", hasPocket: true }, { collar: "mandarin", closure: "zip" }, { collar: "hood", closure: "zip" }, { collar: "hood" },
  { closure: "zip", hasCuffs: true }, { hasCuffs: true, collar: "shirt" },
];

describe("the casual jacket as cut and sewn pieces", () => {
  for (const style of STYLES) it(`sews every edge to one of its length: ${JSON.stringify(style)}`, () => {
    const spec = { ...base, style: { ...base.style, ...style } };
    const wearer = wearerOf(spec, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" });
    const design = designGarment(spec, draftPattern(spec), clothFormOf(wearer).mannequin);
    const pointsOf = ([key, name]: [string, string]) => {
      const piece = design.pieces.find((candidate) => candidate.key === key);
      const found = name.startsWith("mark:") ? piece?.marks?.find((mark) => `mark:${mark.name}` === name) : piece?.edges.find((edge) => edge.name === name);
      expect(found, `${key}/${name}`).toBeDefined();
      return found!.points;
    };
    for (const { a, b } of design.seams) {
      const [one, other] = [polylineLength(pointsOf(a)), polylineLength(pointsOf(b))];
      expect(Math.min(one, other) / Math.max(one, other), `${a.join("/")} to ${b.join("/")}`).toBeGreaterThan(/^(cuff|hemBand)|\/cap.*Top/.test(`${a[0]}|${b.join("/")}`) || /^hemBand/.test(b[0]) ? 0.75 : 0.93);
    }
    const cut = cutGarment(design, 0.02);
    expect(cut.threads.a.length).toBe(cut.threads.b.length);
    expect(cut.sewnCount).toBeLessThan(cut.looseCount);
  });
});
