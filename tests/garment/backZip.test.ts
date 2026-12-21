import { describe, expect, it } from "vitest";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { withHeadOpening } from "@/lib/pattern/withHeadOpening";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Photo garment plan P2.2: a woven neck smaller than the head opens down a zip at centre back.
const TEE: GarmentSpec = DEFAULT_SPEC;
const DRESS: GarmentSpec = { ...DEFAULT_SPEC, kind: "dress" };
const range = (values: number[]) => [Math.min(...values), Math.max(...values)];

describe("a back zip when the neck is smaller than the head", () => {
  it("is added to a woven tee or dress whose neck fails the head check, and then passes it", () => {
    for (const spec of [TEE, DRESS]) {
      expect(patternChecks(draftPattern(spec), "poplin").isNeckOpeningOk).toBe(false);
      const zipped = withHeadOpening(spec, "poplin");
      expect(zipped.style.backZip).toBe(true);
      const pattern = draftPattern(zipped);
      const back = pattern.pieces.find(({ id }) => id === "back")!;
      expect(back.start.y).toBeCloseTo(draftPattern(spec).pieces.find(({ id }) => id === "back")!.start.y + 18, 6);
      expect(back.outline[0].to.x).toBeCloseTo(0.5, 6);
      // The neckline and its band are drafted as before: the opening only adds the zip.
      expect(pattern.necklineLength).toBeCloseTo(draftPattern(spec).necklineLength, 6);
      expect(patternChecks(pattern, "poplin").isNeckOpeningOk).toBe(true);
    }
  });

  it("is never added to a knit, a collared tee or a neck that passes the head, which keep their spec as it was", () => {
    expect(withHeadOpening(TEE, "jersey")).toBe(TEE);
    const polo: GarmentSpec = { ...TEE, style: { ...TEE.style, collar: "polo" } };
    expect(withHeadOpening(polo, "poplin")).toBe(polo);
    const raglan: GarmentSpec = { ...TEE, style: { ...TEE.style, sleeveStyle: "raglan" } };
    expect(withHeadOpening(raglan, "poplin")).toBe(raglan);
    const square: GarmentSpec = { ...TEE, style: { ...TEE.style, neckline: "square" } };
    expect(withHeadOpening(square, "poplin")).toBe(square);
    // Kept by mistake on a knit: taken out again.
    expect(withHeadOpening({ ...TEE, style: { ...TEE.style, backZip: true } }, "jersey").style).not.toHaveProperty("backZip");
  });

  const cases = [
    ["a poplin tee on the whole body", withHeadOpening(TEE, "poplin"), { kind: "body", gender: "female", display: "full", pose: "relaxed" }],
    ["a poplin dress on the form", withHeadOpening(DRESS, "poplin"), { kind: "form", gender: "female", display: "torso", pose: "relaxed" }],
  ] as const;
  describe.each(cases)("draped: %s", (_, spec, mannequin) => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec, fabric: "poplin", mannequin });
    const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
    const heights = (key: string) => Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1);

    it("lays both tapes down centre back, zipped together, under the neckband, nothing through anything", () => {
      expect(Array.from(p).every(Number.isFinite)).toBe(true);
      const said = JSON.stringify({ left: range(heights("backZipUnder")), right: range(heights("backZipOver")), band: range(heights("neckband")) });
      for (const tape of ["backZipUnder", "backZipOver"]) {
        const [low, high] = range(heights(tape));
        expect(high - low, said).toBeGreaterThan(0.15);
        expect(high, said).toBeLessThan(range(heights("neckband"))[1]);
      }
      expect(garmentCrossings(p, mesh.triangles), said).toBe(0);
    });
  });
}, 900000);
