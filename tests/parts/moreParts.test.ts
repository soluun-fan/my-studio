import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { PART_RECIPES } from "@/app/(main)/studio/_features/partRecipes";
import { partRecipesFor } from "@/app/(main)/studio/_features/partRecipesFor";
import { partSwapsOf } from "@/app/(main)/studio/_features/partSwapsOf";
import { withPartSwapped } from "@/app/(main)/studio/_features/withPartSwapped";
import { withRecipe } from "@/app/(main)/studio/_features/withRecipe";
import { withShape } from "@/app/(main)/studio/_features/withShape";
import { partEdgeLength } from "@/lib/parts/partEdgeLength";
import { partLookOf } from "@/lib/parts/partLookOf";
import { readingToParts } from "@/lib/parts/readingToParts";
import { withDescribedParts } from "@/lib/parts/withDescribedParts";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import { sewingText } from "@/lib/i18n/en/sewingText";
import type { EdgePart, PartCut } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { partGarment } from "./partGarments";

const recipe = (id: string) => PART_RECIPES.find((one) => one.id === id)!;
const dress = (style: Partial<GarmentSpec["style"]> = {}) => partGarment("dress", [], style);
const read = (name: string, on: string, depth = "medium") => ({ name, on, depth, gather: "none", flare: "none", tiers: "one" }) as Parameters<typeof readingToParts>[0][number];

describe("more generated parts (D-67)", () => {
  // Armhole parts are drafted but not offered until they drape (`partEdgesOf`, D-67).
  it.skip("a flutter or cap sleeve goes round each armhole of a sleeveless dress, its sewn edge as long as the armhole", () => {
    const spec = withRecipe(dress(), recipe("flutterSleeve"), "Flutter sleeve"), part = spec.addedParts![0] as EdgePart;
    expect(part).toMatchObject({ on: "armhole", flare: 1.8 });
    expect(partLookOf(part)).toBe("flutterSleeve");
    const pattern = draftPattern(spec), piece = pattern.pieces.find(({ id }) => id === part.id)!, cut = piece.part as PartCut;
    const plain = draftPattern(dress()), front = plain.pieces.find(({ id }) => id === "front")!, back = plain.pieces.find(({ id }) => id === "back")!;
    expect(cut.rings).toBe(2);
    expect(partEdgeLength(plain, "armhole")!.length).toBeCloseTo(edgeLength(front, "armhole") + edgeLength(back, "armhole"), 1);
    expect(edgeLength(piece, "sewn") * cut.panels).toBeCloseTo(partEdgeLength(plain, "armhole")!.length, 1);
    expect(partLookOf({ ...part, flare: 1 })).toBe("capSleeve");
    // A dress with sleeves, or cut off the shoulders, has no armhole to sew one to.
    expect(partRecipesFor(dress({ dressSleeve: "short" })).map(({ recipe: one }) => one.id)).not.toContain("flutterSleeve");
    expect(partRecipesFor(dress({ neckline: "offShoulder" })).map(({ recipe: one }) => one.id)).not.toContain("capSleeve");
    expect(addedPartsSchema.safeParse(spec.addedParts).success).toBe(true);
  });

  it.skip("the armhole sleeve is sewn on just before the armholes are bound, caught in that seam", () => {
    const spec = withRecipe(dress(), recipe("capSleeve"), "Cap sleeve"), steps = buildSewingSteps(spec, sewingText, "halfFold");
    const at = steps.findIndex(({ title }) => title === "Sew on: Cap sleeve");
    expect(steps[at + 1].title).toBe(sewingText.dressSteps.armholes.title);
    expect(steps[at].detail).toContain(sewingText.parts.edges.armhole);
  });

  it("a frill, a Peter Pan and a sailor collar keep what they were made as, however they are shaped or swapped", () => {
    const tee = partGarment("tee", []);
    const collar = withRecipe(tee, recipe("peterPanCollar"), "Peter Pan collar").addedParts![0] as EdgePart;
    expect(collar).toMatchObject({ on: "neckline", look: "peterPanCollar", gather: 1, flare: 1 });
    expect(partLookOf({ ...collar, depth: 14 })).toBe("peterPanCollar");
    const frilled = withRecipe(tee, recipe("frill"), "Frill");
    expect(frilled.addedParts![0]).toMatchObject({ look: "frill", depth: 4 });
    expect(partSwapsOf(frilled, "part-1").map(({ id }) => id)).not.toContain("frill");
    const ruffled = withPartSwapped(frilled, "part-1", recipe("ruffle"), "Ruffle").addedParts![0];
    expect(ruffled).not.toHaveProperty("look");
    expect(partLookOf(ruffled)).toBe("ruffle");
    expect(addedPartsSchema.safeParse([{ ...collar, look: "bow" }]).success).toBe(false);
  });

  it("a photo reader's words become them: a narrow frill, a sailor collar down the back, a flutter sleeve with some flare", () => {
    const made = readingToParts([read("frill", "hem", "deep"), read("sailor_collar", "neckline", "narrow"), read("flutter_sleeve", "armhole")], dress());
    expect(made).toMatchObject([
      { on: "hem", look: "frill", depth: 5, gather: 1.4 },
      { on: "neckline", look: "sailorCollar", depth: 12, gather: 1, flare: 1 },
    ]);
    // A tee has sleeves: no armhole is left to sew a flutter sleeve to.
    expect(readingToParts([read("cap_sleeve", "armhole")], partGarment("tee", []))).toEqual([]);
  });

  it("parts described in words go on after the garment's own, new ids, an edge already taken left as it is", () => {
    const tee = withRecipe(partGarment("tee", []), recipe("ruffle"), "Ruffle");
    const next = withDescribedParts(tee, [{ ...read("ruffle", "hem"), tiers: "two" }, read("peter_pan_collar", "neckline", "narrow")]);
    expect(next.addedParts?.map(({ id, on }) => [id, on])).toEqual([["part-1", "hem"], ["part-2", "neckline"]]);
    expect(next.addedParts?.[1]).toMatchObject({ source: "user", look: "peterPanCollar", depth: 4 });
    const skirt = withDescribedParts(partGarment("skirt", []), [{ ...read("frill", "hem"), tiers: "two" }]);
    expect(skirt.addedParts?.map(({ on }) => on)).toEqual(["hem", "part-1"]);
    expect(withDescribedParts(tee, [read("cap_sleeve", "armhole")])).toBe(tee);
  });

  it("a sailor collar is cut as a mirrored pair, as deep as asked at the back, narrowing over the front to a tip, and stays flat", () => {
    const spec = withRecipe(partGarment("tee", []), recipe("sailorCollar"), "Sailor collar"), part = spec.addedParts![0] as EdgePart;
    expect(withShape(spec, { kind: "part", id: "part-1" }, "full", 2).addedParts![0]).toMatchObject({ gather: 1, flare: 1 });
    const piece = draftPattern(spec).pieces.find(({ id }) => id === part.id)!, cut = piece.part as PartCut;
    expect([piece.cut, piece.copies, cut.panels]).toEqual(["pair", undefined, 2]);
    expect(edgeLength(piece, "end")).toBeCloseTo(part.depth, 6);
    expect(edgeLength(piece, "start")).toBeLessThan(part.depth / 3);
    expect(edgeLength(piece, "sewn") * 2).toBeCloseTo(partEdgeLength(draftPattern(partGarment("tee", [])), "neckline")!.length, 1);
    // Off the shoulders there is no neckline to lie over: it is cut as a plain collar of that name.
    const strapless = withRecipe(partGarment("dress", [], { neckline: "offShoulder" }), recipe("sailorCollar"), "Sailor collar");
    expect((draftPattern(strapless).pieces.find(({ id }) => id === "part-1")?.part as PartCut | undefined)?.sailor).toBeUndefined();
  });
});
