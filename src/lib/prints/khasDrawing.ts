import type { KheeDrawing } from "@/types/prints";

const TILE = 32, WIDTH = 2.6;

/**
 * Хас, drawn from its construction (D-72): a cross of two equal bars through the tile's middle, each arm ending in a hook
 * turned the same way round (clockwise), one to a 32 mm tile, so the crosses stand in rows and columns.
 */
export function khasDrawing(): KheeDrawing {
  const near = 6, far = 26, middle = 16, hook = 6;
  return {
    tileMm: TILE,
    strokes: [
      { points: [{ x: near, y: middle - hook }, { x: near, y: middle }, { x: far, y: middle }, { x: far, y: middle + hook }], width: WIDTH },
      { points: [{ x: middle + hook, y: near }, { x: middle, y: near }, { x: middle, y: far }, { x: middle - hook, y: far }], width: WIDTH },
    ],
  };
}
