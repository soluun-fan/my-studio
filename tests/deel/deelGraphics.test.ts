import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { arrangePieces } from "@/lib/garment/arrangePieces";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { panelUv } from "@/lib/garment/panelUv";
import { wearerOf } from "@/lib/garment/wearerOf";
import { deelPartGraphic } from "@/lib/graphics/deelPartGraphic";
import { graphicsSchema } from "@/lib/graphics/graphicsSchema";
import { decorationGraphic } from "@/lib/prints/decorationGraphic";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { PieceGraphic } from "@/types/pieceGraphic";

vi.mock("server-only", () => ({}));

const spec = applyGarmentKind(DEFAULT_SPEC, "deel"), pattern = draftPattern(spec);
const mannequin = buildMannequin(wearerOf(spec, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" }));
const design = designGarment(spec, pattern, mannequin), cut = cutGarment(design, 0.02), start = arrangePieces(design, cut, mannequin);
const body = pattern.pieces.find(({ id }) => id === "deelBody")!;
const graphic = (x: number, y: number, more: Partial<PieceGraphic> = {}): PieceGraphic => ({ id: "graphic-1", piece: "deelBody", name: "", src: "", x, y, width: 6, aspect: 1, angle: 0, ...more });

/** Where on the body a point of a 3D part's texture layout starts (m), or null when the part's cloth does not reach it. */
function placeOn(key: string, u: number, v: number): number[] | null {
  const k = design.pieces.findIndex((piece) => piece.key === key), panel = cut.panels[k], uv = panelUv(panel);
  for (let t = 0; t < panel.triangles.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((n) => panel.triangles[t + n]);
    const [ax, ay, bx, by, cx, cy] = [uv[a * 2], uv[a * 2 + 1], uv[b * 2], uv[b * 2 + 1], uv[c * 2], uv[c * 2 + 1]];
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    const wa = ((by - cy) * (u - cx) + (cx - bx) * (v - cy)) / det, wb = ((cy - ay) * (u - cx) + (ax - cx) * (v - cy)) / det, wc = 1 - wa - wb;
    if (Math.min(wa, wb, wc) < -1e-9) continue;
    return [0, 1, 2].map((axis) => [a, b, c].reduce((sum, n, i) => sum + [wa, wb, wc][i] * start[(cut.first[k] + n) * 3 + axis], 0));
  }
  return null;
}
/** Where a graphic on the deel's body lands on a 3D part: the middle of its picture in that part's layout (uv = x / 100, −y / 100). */
const landing = (placed: PieceGraphic, key: string) => {
  const shown = deelPartGraphic(placed, key);
  return shown && placeOn(key, shown.x / 100, -shown.y / 100);
};

describe("graphics on the deel's cut-in-one body, on its 3D parts (D-83)", () => {
  it("a chest decoration on the wearer's left front lands on the outer front, in front and on the left", () => {
    const at = landing(graphic(10, 30), "deelOuterFront")!;
    expect(at[0]).toBeGreaterThan(0.03);
    expect(at[2]).toBeGreaterThan(0.05);
    expect(landing(graphic(10, 30), "deelBack")).toBeNull();
    expect(deelPartGraphic(graphic(10, 30), "deelInnerFront")).not.toBeNull();
  });

  it("on the wearer's right chest it lies on the энгэр flap of the outer front, mirrored, picture not reversed", () => {
    const right = graphic(10, 45, { side: "right", angle: 20 }), shown = deelPartGraphic(right, "deelOuterFront")!;
    expect(shown.x).toBe(-10);
    expect(shown.angle).toBe(-20);
    const at = placeOn("deelOuterFront", -0.1, -0.45)!;
    expect(at[0]).toBeLessThan(-0.03);
    expect(at[2]).toBeGreaterThan(0.05);
  });

  it("a back motif lands on the back at the centre line, behind", () => {
    const at = landing(graphic(0.5, 30, { face: "back" }), "deelBack")!;
    expect(Math.abs(at[0])).toBeLessThan(0.03);
    expect(at[2]).toBeLessThan(0);
    expect(deelPartGraphic(graphic(0.5, 30, { face: "back" }), "deelOuterFront")).toBeNull();
  });

  it("near the sleeve end it lands on that arm's sleeve, front half for the front, the other arm left bare", () => {
    const sleeveEnd = Math.max(...[body.start, ...body.outline.map(({ to }) => to)].map(({ x }) => x)) - 5;
    const left = landing(graphic(sleeveEnd, 8), "deelSleeveOuter")!;
    expect(left[0]).toBeGreaterThan(0.15);
    expect(landing(graphic(sleeveEnd, 8), "deelSleeveInner")).toBeNull();
    const right = landing(graphic(sleeveEnd, 8, { side: "right" }), "deelSleeveInner")!;
    expect(right[0]).toBeLessThan(-0.15);
    expect(landing(graphic(sleeveEnd, 8), "deelSleeveBackLeft")).toBeNull();
  });

  it("the 3D parts share the 2D quarter's frame: the sleeve reaches as far out and the back as far down as the drafted body", () => {
    const net = [body.start, ...body.outline.map(({ to }) => to)];
    const reach = (key: string, pick: (u: number, v: number) => number) => {
      const k = design.pieces.findIndex((piece) => piece.key === key), uv = panelUv(cut.panels[k]);
      return Math.max(...uv.filter((_, i) => i % 2 === 0).map((u, i) => pick(u, uv[i * 2 + 1])));
    };
    expect(reach("deelSleeveOuter", (u) => u * 100)).toBeCloseTo(Math.max(...net.map(({ x }) => x)), 0);
    expect(reach("deelBack", (_, v) => -v * 100)).toBeCloseTo(Math.max(...net.map(({ y }) => y)), 0);
  });

  it("a decoration seen on a deel in a photo is placed on its body at the spot, and lands there on the 3D deel; saved as placed", () => {
    const spot = { region: "front" as const, side: "right" as const, acrossCm: -9, downShare: 0.3, downCm: 0, widthCm: 8, aspect: 1 };
    const chest = decorationGraphic(pattern, { kind: "applique", spot, src: "" }, "A")!;
    expect(chest).toMatchObject({ piece: "deelBody", face: "front", side: "right", x: 9, width: 8 });
    expect(chest.y).toBeCloseTo(0.3 * Math.max(...[body.start, ...body.outline.map(({ to }) => to)].map(({ y }) => y)), 5);
    const at = landing({ ...chest, id: "graphic-1" }, "deelOuterFront")!;
    expect(at[0]).toBeLessThan(-0.03);
    expect(at[2]).toBeGreaterThan(0.05);
    const back = decorationGraphic(pattern, { kind: "embroidery", spot: { ...spot, region: "back", side: "left", acrossCm: 0, downShare: 0.25, widthCm: 20 }, src: "" }, "B")!;
    expect(back).toMatchObject({ face: "back", x: 0 });
    expect(landing({ ...back, id: "graphic-2" }, "deelBack")![2]).toBeLessThan(0);
    const cuff = decorationGraphic(pattern, { kind: "embroidery", spot: { ...spot, region: "sleeve", side: "left", downCm: 200 }, src: "" }, "C")!;
    expect(landing({ ...cuff, id: "graphic-3" }, "deelSleeveOuter")![0]).toBeGreaterThan(0.15);
    // Far across: kept inside the cloth at that height.
    const wide = decorationGraphic(pattern, { kind: "badge", spot: { ...spot, acrossCm: 80, downShare: 0.4 }, src: "" }, "D")!;
    expect(landing({ ...wide, id: "graphic-4" }, "deelOuterFront") ?? landing({ ...wide, id: "graphic-4" }, "deelInnerFront")).not.toBeNull();
    const saved = graphicsSchema.parse([{ ...chest, id: "graphic-1", src: `data:image/png;base64,${"A".repeat(40)}` }]);
    expect(saved[0]).toMatchObject({ face: "front", side: "right" });
  });
});
