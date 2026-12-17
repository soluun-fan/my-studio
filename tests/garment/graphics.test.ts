import { describe, expect, it } from "vitest";
import { type Affine, graphicUvMatrix } from "@/lib/graphics/graphicUvMatrix";
import { graphicsSchema } from "@/lib/graphics/graphicsSchema";

const applyAffine = ([a, b, c, d, e, f]: Affine, x: number, y: number): [number, number] => [a * x + b * y + c, d * x + e * y + f];
const logo = { x: 10, y: 20, width: 8, aspect: 0.5, angle: 0 };
const uvOf = (x: number, y: number, sign: 1 | -1 = 1): [number, number] => [(sign * x) / 100, -y / 100];
const near = ([s, t]: [number, number], [es, et]: [number, number]) => { expect(s).toBeCloseTo(es, 6); expect(t).toBeCloseTo(et, 6); };

describe("a graphic's place on the cloth (F4)", () => {
  it("its middle is the picture's middle, its corners the picture's corners (head at the top of the sheet)", () => {
    const map = graphicUvMatrix(logo, 1, { x: 0, y: 0 });
    near(applyAffine(map, ...uvOf(10, 20)), [0.5, 0.5]);
    near(applyAffine(map, ...uvOf(6, 18)), [0, 1]);
    near(applyAffine(map, ...uvOf(14, 22)), [1, 0]);
  });

  it("a cloth whose texture runs the other way round finds the same place", () => {
    near(applyAffine(graphicUvMatrix(logo, -1, { x: 0, y: 0 }), ...uvOf(6, 18, -1)), [0, 1]);
  });

  it("turned a quarter clockwise, the picture's right edge points down the sheet", () => {
    const map = graphicUvMatrix({ ...logo, angle: 90 }, 1, { x: 0, y: 0 });
    near(applyAffine(map, ...uvOf(10, 24)), [1, 0.5]);
  });

  it("a drawn piece's grain turn is undone first", () => {
    const start = { x: 0, y: 0 }, degrees = 30, angle = (-degrees * Math.PI) / 180;
    const turned = { x: 10 * Math.cos(angle) - 20 * Math.sin(angle), y: 10 * Math.sin(angle) + 20 * Math.cos(angle) };
    near(applyAffine(graphicUvMatrix(logo, 1, start, degrees), ...uvOf(turned.x, turned.y)), [0.5, 0.5]);
  });

  it("the saved list takes pictures only, a few at most, ids unique", () => {
    const one = { id: "graphic-1", piece: "front", name: "logo.png", src: "data:image/png;base64,iVBORw0KGgo=", ...logo };
    expect(graphicsSchema.safeParse([one]).success).toBe(true);
    expect(graphicsSchema.safeParse([{ ...one, src: "https://example.com/a.png" }]).success).toBe(false);
    expect(graphicsSchema.safeParse([{ ...one, src: "data:text/html;base64,PGI+" }]).success).toBe(false);
    expect(graphicsSchema.safeParse([one, one]).success).toBe(false);
  });
});

describe("a graphic dragged on the sheet (F4)", async () => {
  const { graphicDragged } = await import("@/lib/graphics/graphicDragged");
  const placed = { x: 10, y: 20, width: 8, angle: 0 };
  it("moves by the pointer's travel", () => expect(graphicDragged(placed, "move", { x: 0, y: 0 }, { x: 3, y: -2 })).toEqual({ x: 13, y: 18 }));
  it("scales about its middle", () => expect(graphicDragged(placed, "scale", { x: 14, y: 20 }, { x: 18, y: 20 })).toEqual({ width: 16 }));
  it("never shrinks below the smallest size", () => expect(graphicDragged(placed, "scale", { x: 14, y: 20 }, { x: 10, y: 20 })).toEqual({ width: 1 }));
  it("turns its head towards the pointer, snapping with Shift", () => {
    expect(graphicDragged(placed, "turn", { x: 10, y: 10 }, { x: 20, y: 20 })).toEqual({ angle: 90 });
    expect(graphicDragged(placed, "turn", { x: 10, y: 10 }, { x: 20, y: 13 }, true)).toEqual({ angle: 60 });
  });
});

describe("graphics are kept with the design, never draped (F4)", async () => {
  const { DEFAULT_SPEC } = await import("@/lib/constants");
  const { specSchema } = await import("@/app/(main)/studio/_features/specSchema");
  const { savedDesignSchema } = await import("@/app/(main)/studio/_features/savedDesignSchema");
  const graphics = [{ id: "graphic-1" as const, piece: "front" as const, name: "logo.png", src: "data:image/png;base64,iVBORw0KGgo=", x: 0, y: 20, width: 8, aspect: 0.5, angle: 0 }];
  it("the saved design and project file keep them", () => {
    const saved = savedDesignSchema.parse({ spec: { ...DEFAULT_SPEC, graphics }, fabricHex: null });
    expect(saved.spec.graphics).toEqual(graphics);
  });
  it("the drape request's spec leaves them out", () => {
    expect(specSchema.parse({ ...DEFAULT_SPEC, graphics }).graphics).toBeUndefined();
  });
});
