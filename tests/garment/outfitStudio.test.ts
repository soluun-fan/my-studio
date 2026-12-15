import { describe, expect, it } from "vitest";
import { editPartOf, type StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { outfitGarmentOf } from "@/app/(main)/studio/_features/outfitGarmentOf";
import { outfitSchema } from "@/app/(main)/studio/_features/outfitSchema";
import { projectFileOf } from "@/app/(main)/studio/_features/projectFileOf";
import { readProjectFile } from "@/app/(main)/studio/_features/readProjectFile";
import { sceneWearer } from "@/app/(main)/studio/_features/sceneWearer";
import { snapshotOfProject } from "@/app/(main)/studio/_features/snapshotOfProject";
import { wornAsEdited } from "@/app/(main)/studio/_features/wornAsEdited";
import { DEFAULT_SPEC } from "@/lib/constants";
import { garmentKind } from "@/lib/pattern/garmentKind";

const tee = { ...DEFAULT_SPEC, pointMoves: { front: { hem: { x: 2, y: 1 } } } };
const trousers = outfitGarmentOf("pants", tee);
const base: StudioSnapshot = {
  spec: tee, picked: { fabricHex: null, print: "plain", printHex: null, colourways: [], colourway: 0 }, material: "jersey", colours: {}, looks: {},
  mannequin: { kind: "form", gender: "female", display: "torso", pose: "relaxed" },
};

describe("outfits in the studio (D12)", () => {
  it("a garment added underneath is drafted fresh in the wearer's size, in its kind's first fabric", () => {
    expect(garmentKind(trousers.spec)).toBe("pants");
    expect(trousers.fabric).toBe("denim");
    expect(trousers.spec.pointMoves).toBeUndefined();
    expect(trousers.spec.measurements.waist).toBe(tee.measurements.waist);
    expect(outfitSchema.safeParse([trousers]).success).toBe(true);
    expect(outfitSchema.safeParse([trousers, trousers, trousers, trousers]).success).toBe(false);
  });

  it("taking one up to edit swaps it with the garment edited, fabric and all", () => {
    const worn = wornAsEdited({ ...base, pieceFabrics: { sleeve: "poplin" }, outfit: [trousers] }, 0);
    expect(garmentKind(worn.spec)).toBe("pants");
    expect(worn.material).toBe("denim");
    expect(worn.pieceFabrics).toBeUndefined();
    expect(worn.outfit).toEqual([{ spec: tee, fabric: "jersey", tuning: undefined, pieceFabrics: { sleeve: "poplin" }, pieceContacts: undefined }]);
    expect(wornAsEdited(worn, 0).spec).toEqual(tee);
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
