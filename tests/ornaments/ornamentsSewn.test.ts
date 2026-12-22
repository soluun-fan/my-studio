import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { partRecipesFor } from "@/app/(main)/studio/_features/partRecipesFor";
import { withRecipe } from "@/app/(main)/studio/_features/withRecipe";
import { withShape } from "@/app/(main)/studio/_features/withShape";
import { PART_RECIPES } from "@/app/(main)/studio/_features/partRecipes";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { designGarment } from "@/lib/garment/designGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { wearerOf } from "@/lib/garment/wearerOf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { MannequinSettings } from "@/types/garment3d";
import { ornamentGarment } from "./ornamentGarment";

const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const recipe = (id: string) => PART_RECIPES.find((one) => one.id === id)!;
const DEEL = ornamentGarment("deel", []);
const designOf = (spec: typeof DEEL) => designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, FORM)));

describe("ornaments on the garment (D-71)", () => {
  it("offers a deel its binding and knot buttons, a tee its bows and appliqués", () => {
    const ids = (spec: typeof DEEL) => partRecipesFor(spec).filter(({ canAdd }) => canAdd).map(({ recipe: one }) => one.id);
    expect(ids(DEEL)).toEqual(["binding", "knots"]);
    expect(ids(ornamentGarment("tee", []))).toEqual(expect.arrayContaining(["bow", "ribbonTie", "circle", "diamond"]));
    expect(ids(ornamentGarment("tee", []))).not.toContain("binding");
  });

  it("binds each free edge in turn, then has none left", () => {
    let spec = DEEL;
    for (let k = 0; k < 4; k++) spec = withRecipe(spec, recipe("binding"), "Binding");
    expect(spec.addedParts!.map((part) => part.on)).toEqual(["opening", "collarEdge", "sleeveHem", "hem"]);
    expect(withRecipe(spec, recipe("binding"), "Binding")).toBe(spec);
  });

  it("shapes a binding's width and the number of knot buttons", () => {
    const spec = withRecipe(withRecipe(DEEL, recipe("binding"), "Binding"), recipe("knots"), "Knots");
    const wider = withShape(spec, { kind: "part", id: "part-1" }, "wide", 2.34), more = withShape(spec, { kind: "part", id: "part-2" }, "count", 7.4);
    expect(wider.addedParts![0]).toMatchObject({ width: 2.3 });
    expect(more.addedParts![1]).toMatchObject({ count: 7 });
    expect(withShape(spec, { kind: "part", id: "part-2" }, "count", 40).addedParts![1]).toMatchObject({ count: 9 });
  });

  it("sews a binding past each piece's edge, unhemmed, and holds knot buttons at their marks on the outer front", () => {
    const spec = ornamentGarment("deel", [{ kind: "binding", on: "hem", width: 1 }, { kind: "knots", on: "opening", count: 3 }]);
    const design = designOf(spec);
    const strips = design.pieces.filter(({ pieceId }) => pieceId === "part-1"), knots = design.pieces.filter(({ pieceId }) => pieceId === "part-2");
    expect(strips.map(({ key }) => key)).toEqual(["part-1", "part-1-2"]);
    expect(design.pieces.find(({ key }) => key === "deelBack")!.hems).not.toContain("hem");
    expect(design.seams).toContainEqual({ a: ["part-1", "sewn0"], b: ["deelBack", "hem"] });
    expect(knots).toHaveLength(3);
    expect(design.pieces.find(({ key }) => key === "deelOuterFront")!.marks!.map(({ name }) => name)).toEqual(["part-2", "part-2-2", "part-2-3"]);
  });

  it("lays a bow on a tee's front one layer out, sewn to a mark of its shape", () => {
    const spec = ornamentGarment("tee", [{ kind: "patch", on: "front", at: { x: 0.5, y: 0.3 }, width: 11, depth: 8, look: "bow" }]);
    const design = designOf(spec);
    const bow = design.pieces.find(({ key }) => key === "part-1")!;
    expect(bow.placement.layer).toBe(1);
    expect(bow.edges.find(({ name }) => name === "sewn")!.points.length).toBe(13);
    expect(design.seams).toContainEqual({ a: ["part-1", "sewn"], b: ["front", "mark:part-1"] });
  });

  it("gives a deel steps for its ornaments only, knot buttons before the binding that catches their loops, in both languages", () => {
    const spec = ornamentGarment("deel", [{ kind: "binding", on: "opening", width: 1 }, { kind: "knots", on: "opening", count: 5 }]);
    for (const text of [en, mn]) {
      const steps = buildSewingSteps(spec, text, "halfFold");
      expect(steps).toHaveLength(2);
      expect(steps[0].detail).toContain("5");
      expect(steps[1].detail).toContain(text.parts.edges.opening);
      expect(steps.every(({ detail }) => !/\{\w+\}/.test(detail))).toBe(true);
    }
    expect(buildSewingSteps(DEEL, en, "halfFold")).toEqual([]);
  });
});
