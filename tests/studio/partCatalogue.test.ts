import { describe, expect, it } from "vitest";
import { fullnessKey } from "@/app/(main)/studio/_features/fullnessKey";
import { PART_PICTURES } from "@/app/(main)/studio/_features/partPictures";
import { partPlacesOf } from "@/app/(main)/studio/_features/partPlacesOf";
import { PART_RECIPES } from "@/app/(main)/studio/_features/partRecipes";
import { partRecipesFor } from "@/app/(main)/studio/_features/partRecipesFor";
import { partsInPlace } from "@/app/(main)/studio/_features/partsInPlace";
import { partSwapsOf } from "@/app/(main)/studio/_features/partSwapsOf";
import { projectFileOf } from "@/app/(main)/studio/_features/projectFileOf";
import { projectFileSchema } from "@/app/(main)/studio/_features/projectFileSchema";
import { savedDesignSchema } from "@/app/(main)/studio/_features/savedDesignSchema";
import { shapeRange } from "@/app/(main)/studio/_features/shapeRange";
import { shapeTargetAt } from "@/app/(main)/studio/_features/shapeTargetAt";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { withPartMoved } from "@/app/(main)/studio/_features/withPartMoved";
import { withPartSwapped } from "@/app/(main)/studio/_features/withPartSwapped";
import { withRecipe } from "@/app/(main)/studio/_features/withRecipe";
import { withShape } from "@/app/(main)/studio/_features/withShape";
import { DEFAULT_SPEC } from "@/lib/constants";
import { shapeText as en } from "@/lib/i18n/en/shapeText";
import { shapeText as mn } from "@/lib/i18n/mn/shapeText";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

const KINDS = (["tee", "dress", "skirt", "pants"] as const).map((kind) => applyGarmentKind(DEFAULT_SPEC, kind));
const recipe = (id: string) => PART_RECIPES.find((one) => one.id === id)!;
const added = (spec: GarmentSpec, ...ids: string[]) => ids.reduce((now, id) => withRecipe(now, recipe(id), id), spec);
const part = { kind: "part", id: "part-1" } as const;

describe("the Parts tray", () => {
  it("gives every garment only parts it can take, each a valid recipe with a drawing and a name in both languages", () => {
    for (const spec of KINDS) {
      const recipes = partRecipesFor(spec);
      expect(recipes.length).toBeGreaterThan(2);
      for (const { recipe: one, canAdd } of recipes) {
        expect(canAdd, `${spec.kind} ${one.id}`).toBe(true);
        const next = withRecipe(spec, one, one.id);
        expect(next.addedParts).toHaveLength(1);
        expect(specSchema.safeParse(next).success, `${spec.kind} ${one.id}`).toBe(true);
        expect(PART_PICTURES[one.id].part && en.recipes[one.id] && mn.recipes[one.id]).toBeTruthy();
      }
    }
    expect(partRecipesFor(KINDS[2]).map(({ recipe: { id } }) => id)).not.toContain("bellCuff");
    expect(partRecipesFor({ ...DEFAULT_SPEC, isDrawnOnly: true })).toEqual([]);
  });
  it("sews a part on the first free edge, then hangs the next below as a tier, up to the most a garment may have", () => {
    const tiers = added(DEFAULT_SPEC, "tier", "tier", "ruffle");
    expect(tiers.addedParts?.map(({ on }) => on)).toEqual(["hem", "part-1", "sleeveHem"]);
    const full = added(DEFAULT_SPEC, ...Array<string>(12).fill("tier"));
    expect(full.addedParts).toHaveLength(ADDED_PART_LIMITS.most);
    expect(specSchema.safeParse(full).success).toBe(true);
  });
  it("knows the parts that wait off the garment, and offers none that would", () => {
    const spec = added(DEFAULT_SPEC, "capeCollar", "band");
    expect(partsInPlace(spec)).toHaveLength(2);
    expect(partsInPlace({ ...spec, style: { ...spec.style, collar: "polo" } }).map(({ id }) => id)).toEqual(["part-2"]);
    const heavy = added(DEFAULT_SPEC, ...Array<string>(7).fill("tier")), started = performance.now();
    for (const { recipe: one, canAdd } of partRecipesFor(heavy)) expect(partsInPlace(withRecipe(heavy, one, "x")).length > partsInPlace(heavy).length).toBe(canAdd);
    expect(performance.now() - started).toBeLessThan(2000);
  });
  it("swaps a part for another of its edge and moves it to a free one, keeping its id", () => {
    const spec = added(DEFAULT_SPEC, "ruffle", "tier");
    expect(partSwapsOf(spec, "part-2").map(({ id }) => id)).toContain("flounce");
    expect(partSwapsOf(spec, "part-2").map(({ id }) => id)).not.toContain("capeCollar");
    expect(withPartSwapped(spec, "part-1", recipe("flounce"), "Flounce").addedParts?.[0]).toMatchObject({ id: "part-1", on: "hem", name: "Flounce", flare: 1.7 });
    expect(partPlacesOf(spec, "part-1")).toEqual(["neckline", "sleeveHem", "hem"]);
    expect(withPartMoved(spec, "part-1", "neckline").addedParts?.map(({ on }) => on)).toEqual(["neckline", "part-1"]);
  });
  it("survives the autosave and a project file", () => {
    const spec = added(DEFAULT_SPEC, "ruffle", "tier", "patch"), dye = { fabricHex: null, print: "plain" as const, printHex: null, colourways: [], colourway: 0 };
    expect(savedDesignSchema.parse(JSON.parse(JSON.stringify({ spec, ...dye }))).spec.addedParts).toEqual(spec.addedParts);
    const file = projectFileOf({ spec, picked: dye, material: "jersey", colours: {}, looks: {}, mannequin: { kind: "form", gender: "female", display: "torso", pose: "relaxed" } }, "Test", new Date());
    expect(projectFileSchema.parse(JSON.parse(JSON.stringify(file))).design.spec.addedParts).toEqual(spec.addedParts);
  });
});

describe("shaping a number", () => {
  it("steps gently and stops at the limits of the part, or of the garment's own slider", () => {
    const spec = added(DEFAULT_SPEC, "ruffle");
    expect(shapeRange(withShape(spec, part, "long", 13.3), part, "long")?.value).toBe(13.5);
    expect(shapeRange(withShape(spec, part, "long", 999), part, "long")?.value).toBe(ADDED_PART_LIMITS.edge.depth.max);
    expect(shapeRange(withShape(spec, part, "full", 0), part, "full")?.value).toBe(1);
    for (const target of [{ kind: "length" }, { kind: "sleeve" }] as const) for (const wanted of [-50, 33.3, 500]) expect(specSchema.safeParse(withShape(DEFAULT_SPEC, target, "long", wanted)).success).toBe(true);
    expect(withShape(spec, part, "long", 8)).toBe(spec);
  });
  it("pulls gathers in a gathered or plain part, flare in a part cut on a curve", () => {
    expect(fullnessKey({ gather: 1.8, flare: 1 })).toBe("gather");
    expect(fullnessKey({ gather: 1, flare: 1 })).toBe("gather");
    expect(fullnessKey({ gather: 1, flare: 1.5 })).toBe("flare");
  });
  it("takes hold of what is tapped: the part, the sleeves, else the length", () => {
    const spec = added(DEFAULT_SPEC, "ruffle");
    expect(shapeTargetAt(spec, "part-1" as ClothPieceId)).toEqual(part);
    expect(shapeTargetAt(spec, "sleeve")).toEqual({ kind: "sleeve" });
    expect(shapeTargetAt(spec, "back")).toEqual({ kind: "length" });
    // A garment without sleeves has only its length.
    expect(shapeTargetAt(KINDS[2], "sleeve")).toEqual({ kind: "length" });
  });
});
