import { describe, expect, it } from "vitest";
import type { StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { layerStack } from "@/app/(main)/studio/_features/layerStack";
import { outfitGarmentOf } from "@/app/(main)/studio/_features/outfitGarmentOf";
import { outfitOfStack } from "@/app/(main)/studio/_features/outfitOfStack";
import { outfitSchema } from "@/app/(main)/studio/_features/outfitSchema";
import { withLayerAdded } from "@/app/(main)/studio/_features/withLayerAdded";
import { withLayerMoved } from "@/app/(main)/studio/_features/withLayerMoved";
import { wornAsEdited } from "@/app/(main)/studio/_features/wornAsEdited";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { OutfitGarment } from "@/types/outfit";

// Layers in the studio (D-65): garments put on from the Library, worn under or over the one edited, moved, hidden, edited in place.
const tee = DEFAULT_SPEC;
const pants: OutfitGarment = { spec: applyGarmentKind(tee, "pants"), fabric: "denim" };
const skirt: OutfitGarment = { spec: applyGarmentKind(tee, "skirt"), fabric: "wool" };
const dress: OutfitGarment = { spec: applyGarmentKind(tee, "dress"), fabric: "poplin", isOver: true };
const kinds = (outfit: OutfitGarment[]) => outfit.map((garment) => `${garmentKind(garment.spec)}${garment.isOver ? "^" : ""}`);
const base: StudioSnapshot = {
  spec: tee, picked: { fabricHex: null, print: "plain", printHex: null, colourways: [], colourway: 0 }, material: "jersey", colours: {}, looks: {},
  mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" },
};

describe("layers in the studio (D-65)", () => {
  it("places the edited garment between those under it and those over it", () => {
    expect(layerStack([pants, dress])).toEqual([{ index: 0 }, "edited", { index: 1 }]);
    expect(layerStack([])).toEqual(["edited"]);
    expect(kinds(outfitOfStack([pants, null, { ...dress, isOver: undefined }]))).toEqual(["pants", "dress^"]);
    expect(kinds(outfitOfStack([null, dress]))).toEqual(["dress^"]);
    expect(kinds(outfitOfStack([dress, null]))).toEqual(["dress"]);
  });

  it("puts a Library garment on in the layer it is usually worn in", () => {
    const dressOf = outfitGarmentOf({ type: "garment", garment: "dress" }, tee)!;
    const pantsOf = outfitGarmentOf({ type: "garment", garment: "pants" }, tee)!;
    expect(pantsOf.fabric).toBe("denim");
    expect(pantsOf.spec.measurements.chest).toBe(tee.measurements.chest);
    expect(kinds(withLayerAdded([], tee, pantsOf))).toEqual(["pants"]);
    expect(kinds(withLayerAdded([pants], tee, dressOf))).toEqual(["pants", "dress^"]);
    // Editing a dress, a tee goes under it.
    expect(kinds(withLayerAdded([], dress.spec, outfitGarmentOf({ type: "garment", garment: "tee" }, dress.spec)!))).toEqual(["tee"]);
    expect(outfitGarmentOf({ type: "avatar", body: "body", gender: "female" }, tee)).toBeNull();
    expect(outfitGarmentOf({ type: "preset", slug: "relaxed-crew-tee" }, tee)?.fabric).toBe("jersey");
  });

  it("places a deel over a tee and a tee under an edited deel", () => {
    const deel = outfitGarmentOf({ type: "garment", garment: "deel" }, tee)!;
    expect(kinds(withLayerAdded([], tee, deel))).toEqual(["deel^"]);
    const under = outfitGarmentOf({ type: "garment", garment: "tee" }, deel.spec)!;
    expect(kinds(withLayerAdded([], deel.spec, under))).toEqual(["tee"]);
  });

  it("moves a garment one layer in or out, past the edited one too", () => {
    expect(kinds(withLayerMoved([pants, dress], 1, -1))).toEqual(["pants", "dress"]);
    expect(kinds(withLayerMoved([pants, dress], 0, 1))).toEqual(["pants^", "dress^"]);
    expect(kinds(withLayerMoved([pants, dress], 1, 1))).toEqual(["pants", "dress^"]);
    expect(kinds(withLayerMoved([pants, dress], 0, -1))).toEqual(["pants", "dress^"]);
  });

  it("editing a garment under another keeps both in their layers, and back again", () => {
    const worn = wornAsEdited({ ...base, outfit: [pants, dress] }, 1);
    expect(garmentKind(worn.spec)).toBe("dress");
    expect(kinds(worn.outfit!)).toEqual(["pants", "tee"]);
    const back = wornAsEdited(worn, 1);
    expect(garmentKind(back.spec)).toBe("tee");
    expect(kinds(back.outfit!)).toEqual(["pants", "dress^"]);
  });

  it("a garment taken off for now is saved as such and put on again when edited", () => {
    const hidden = { ...skirt, isHidden: true as const };
    expect(outfitSchema.safeParse([hidden, dress]).success).toBe(true);
    expect(outfitSchema.parse([hidden])[0].isHidden).toBe(true);
    expect(wornAsEdited({ ...base, outfit: [hidden] }, 0).outfit).toEqual([{ spec: tee, fabric: "jersey", tuning: undefined, pieceFabrics: undefined, pieceContacts: undefined, isOver: true }]);
  });
});
