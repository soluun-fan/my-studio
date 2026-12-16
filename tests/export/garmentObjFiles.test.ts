import { describe, expect, it } from "vitest";
import { garmentObjFiles } from "@/app/(main)/studio/_features/garmentObjFiles";
import type { DrapedGarment, DrapedPart } from "@/types/drape";

function part(pieceId: DrapedPart["pieceId"]): DrapedPart {
  const piece: Pick<DrapedPart, "key" | "pieceId" | "position" | "uv" | "index"> = {
    key: pieceId, pieceId, position: [0, 0, 0, 1, 0, 0, 0, 1, 0], uv: [0, 0, 1, 0, 0, 1], index: [0, 1, 2],
  };
  return piece as DrapedPart;
}

/** Each material's Kd line, by material name. */
function colours(mtl: string): Record<string, string> {
  const found = [...mtl.matchAll(/newmtl (\S+)\nKd ([^\n]+)/g)];
  return Object.fromEntries(found.map(([, name, kd]) => [name, kd]));
}

describe("the garment as OBJ + MTL downloads (I3)", () => {
  const garment: DrapedGarment = { parts: [part("front"), part("back"), part("sleeve")] };

  it("names the .mtl from the .obj and colours a piece of another fabric in that fabric's colour", () => {
    const [obj, mtl] = garmentObjFiles(garment, { hex: "#ff0000", pieceFabrics: { sleeve: "denim" }, pieceColours: { denim: "#0000ff" } }, "T-shirt");
    expect(obj.name).toBe("T-shirt.obj");
    expect(mtl.name).toBe("T-shirt.mtl");
    expect(obj.content).toContain("mtllib T-shirt.mtl");
    expect(colours(mtl.content)).toEqual({ front: "1.0000 0.0000 0.0000", back: "1.0000 0.0000 0.0000", sleeve: "0.0000 0.0000 1.0000" });
  });

  it("gives a piece of another fabric with no colour of its own the garment's colour", () => {
    const [, mtl] = garmentObjFiles(garment, { hex: "#00ff00", pieceFabrics: { sleeve: "denim" } }, "tee");
    expect(colours(mtl.content).sleeve).toBe("0.0000 1.0000 0.0000");
  });
});
