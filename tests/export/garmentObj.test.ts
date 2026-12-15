import { describe, expect, it } from "vitest";
import { garmentMtl } from "@/lib/export/garmentMtl";
import { garmentObj } from "@/lib/export/garmentObj";
import type { DrapedGarment, DrapedPart } from "@/types/drape";

/** A part with only what the OBJ reads: a unit square of two triangles facing +z, shifted along x. */
function square(key: string, shift: number): DrapedPart {
  const part: Pick<DrapedPart, "key" | "pieceId" | "position" | "uv" | "index"> = {
    key,
    pieceId: "front",
    position: [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0].map((v, k) => (k % 3 === 0 ? v + shift : v)),
    uv: [0, 0, 1, 0, 1, 1, 0, 1],
    index: [0, 1, 2, 0, 2, 3],
  };
  return part as DrapedPart;
}

/** A minimal OBJ reader: vertices, uv, normals and faces (1-based, v/vt/vn). */
function readObj(text: string) {
  const rows = text.split("\n").map((row) => row.trim().split(/\s+/));
  const of = (tag: string) => rows.filter((r) => r[0] === tag).map((r) => r.slice(1).map(Number));
  const faces = rows.filter((r) => r[0] === "f").map((r) => r.slice(1).map((c) => c.split("/").map(Number)));
  return { v: of("v"), vt: of("vt"), vn: of("vn"), faces, objects: rows.filter((r) => r[0] === "o").map((r) => r[1]) };
}

describe("draped garment as OBJ", () => {
  const garment: DrapedGarment = { parts: [square("front", 0), square("back", 2)], under: [square("front", 5)] };

  it("writes every piece as an object with its points, uv, normals and faces indexed across the file", () => {
    const obj = readObj(garmentObj(garment, "uran.mtl"));
    expect(obj.objects).toEqual(["front", "back", "under-front"]);
    expect(obj.v).toHaveLength(12);
    expect(obj.vt).toHaveLength(12);
    expect(obj.faces).toHaveLength(6);
    // The second piece's first face refers to its own points (5 … 8), whose x starts at 2.
    expect(obj.faces[2].map(([v]) => v)).toEqual([5, 6, 7]);
    expect(obj.v[obj.faces[2][0][0] - 1][0]).toBe(2);
    for (const face of obj.faces) for (const [v, vt, vn] of face) {
      expect(v).toBe(vt);
      expect(v).toBe(vn);
      expect(v).toBeLessThanOrEqual(12);
    }
    // Counter-clockwise in x, y: the normal faces +z.
    for (const n of obj.vn) expect(n).toEqual([0, 0, 1]);
    expect(garmentObj(garment, "uran.mtl")).toContain("mtllib uran.mtl\n");
    expect(garmentObj(garment)).not.toContain("mtllib");
  });

  it("writes a material per piece name in its colour", () => {
    const mtl = garmentMtl({ front: "#ff8000", sleeve: "bad" });
    expect(mtl).toContain("newmtl front\nKd 1.0000 0.5020 0.0000");
    expect(mtl).toContain("newmtl sleeve\nKd 0.8000 0.8000 0.8000");
  });
});
