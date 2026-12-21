import { describe, expect, it } from "vitest";
import { editPartOf, type StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { outfitSchema } from "@/app/(main)/studio/_features/outfitSchema";
import { projectFileOf } from "@/app/(main)/studio/_features/projectFileOf";
import { readProjectFile } from "@/app/(main)/studio/_features/readProjectFile";
import { sceneWearer } from "@/app/(main)/studio/_features/sceneWearer";
import { snapshotOfProject } from "@/app/(main)/studio/_features/snapshotOfProject";
import { wornAsEdited } from "@/app/(main)/studio/_features/wornAsEdited";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { OutfitGarment } from "@/types/outfit";

const tee = { ...DEFAULT_SPEC, pointMoves: { front: { hem: { x: 2, y: 1 } } } };
// A saved layer underneath (the studio no longer adds one: owner, 2026-12-18).
const trousers: OutfitGarment = { spec: applyGarmentKind({ ...tee, pointMoves: undefined }, "pants"), fabric: "denim" };
const base: StudioSnapshot = {
  spec: tee, picked: { fabricHex: null, print: "plain", printHex: null, colourways: [], colourway: 0 }, material: "jersey", colours: {}, looks: {},
  mannequin: { kind: "form", gender: "female", display: "torso", pose: "relaxed" },
};

describe("outfits in the studio (D12)", () => {
  it("a saved outfit holds at most three garments underneath", () => {
    expect(outfitSchema.safeParse([trousers]).success).toBe(true);
    expect(outfitSchema.safeParse([trousers, trousers, trousers, trousers]).success).toBe(false);
  });

  it("taking one up to edit swaps it with the garment edited, fabric and all, each staying in its layer (D-65)", () => {
    const worn = wornAsEdited({ ...base, pieceFabrics: { sleeve: "poplin" }, outfit: [trousers] }, 0);
    expect(garmentKind(worn.spec)).toBe("pants");
    expect(worn.material).toBe("denim");
    expect(worn.pieceFabrics).toBeUndefined();
    // The tee was worn over the trousers, and still is.
    expect(worn.outfit).toEqual([{ spec: tee, fabric: "jersey", tuning: undefined, pieceFabrics: { sleeve: "poplin" }, pieceContacts: undefined, isOver: true }]);
    const back = wornAsEdited(worn, 0);
    expect(back.spec).toEqual(tee);
    expect(back.outfit).toEqual([trousers]);
  });

  it("an outfit change is one undo step named outfit", () => {
    expect(editPartOf(base, { ...base, outfit: [trousers] })).toBe("outfit");
  });

  it("the outfit is worn on a whole body when trousers are in it, and the camera takes the trousers in", () => {
    const { mannequin, below } = sceneWearer({ spec: tee, mannequin: base.mannequin, outfit: [trousers] });
    expect(mannequin.kind === "body" || mannequin.display === "full").toBe(true);
    expect(below && garmentKind(below)).toBe("pants");
    expect(sceneWearer({ spec: tee, mannequin: base.mannequin })).toEqual({ mannequin: base.mannequin });
  });

  it("is saved in the project file and opens again; a file without one opens without", () => {
    const made = { ...base, outfit: [trousers] };
    const read = readProjectFile(JSON.stringify(projectFileOf(made, "Look", new Date())));
    expect(read.ok && snapshotOfProject(read.project).outfit).toEqual([trousers]);
    const plain = readProjectFile(JSON.stringify(projectFileOf(base, "Plain", new Date())));
    expect(plain.ok && snapshotOfProject(plain.project).outfit).toBeUndefined();
  });
});
