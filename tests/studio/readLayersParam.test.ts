import { describe, expect, it } from "vitest";
import { readLayersParam } from "@/app/(main)/studio/_features/readLayersParam";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { OutfitGarment } from "@/types/outfit";

// A link that opens layers (D-65): `?layers=` names garments worn with the one it opens, each in its usual layer.
const tee = DEFAULT_SPEC;
const kinds = (outfit: OutfitGarment[] | undefined) => outfit?.map((garment) => `${garmentKind(garment.spec)}${garment.isOver ? "^" : ""}`);

describe("readLayersParam", () => {
  it("puts a jacket over the tee opened and a tee under the jacket opened", () => {
    expect(kinds(readLayersParam("jacket", tee))).toEqual(["jacket^"]);
    expect(kinds(readLayersParam("tee", applyGarmentKind(tee, "jacket")))).toEqual(["tee"]);
  });

  it("puts a skirt over the trousers opened, and trousers under a deel", () => {
    expect(kinds(readLayersParam("skirt", applyGarmentKind(tee, "pants")))).toEqual(["skirt^"]);
    expect(kinds(readLayersParam("pants", applyGarmentKind(tee, "deel")))).toEqual(["pants"]);
    // Editing a skirt, trousers go under it.
    expect(kinds(readLayersParam("pants", applyGarmentKind(tee, "skirt")))).toEqual(["pants"]);
  });

  it("wears a second tee over the one opened, and several garments in their layers", () => {
    expect(kinds(readLayersParam("oversized-long-sleeve", tee))).toEqual(["tee^"]);
    expect(kinds(readLayersParam("pants,jacket", tee))).toEqual(["pants", "jacket^"]);
  });

  it("ignores what it does not know, and keeps at most three", () => {
    expect(readLayersParam("cape", tee)).toBeUndefined();
    expect(readLayersParam(undefined, tee)).toBeUndefined();
    expect(readLayersParam(["tee"], tee)).toBeUndefined();
    expect(readLayersParam("pants,tee,jacket,deel", tee)).toHaveLength(3);
  });
});
