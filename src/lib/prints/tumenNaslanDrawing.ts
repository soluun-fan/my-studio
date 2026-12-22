import type { KheeDrawing } from "@/types/prints";

const TILE = 32, WIDTH = 2.4;

/**
 * Түмэн наслан, drawn from its construction (D-72) as a linked хас: the cross's bars run on into the next tiles, so the crosses
 * join into one endless lattice, and each arm carries its hook turned the same way round.
 */
export function tumenNaslanDrawing(): KheeDrawing {
  const middle = 16, near = 6, far = 26;
  return {
    tileMm: TILE,
    strokes: [
      { points: [{ x: 0, y: middle }, { x: TILE, y: middle }], width: WIDTH },
      { points: [{ x: middle, y: 0 }, { x: middle, y: TILE }], width: WIDTH },
      { points: [{ x: middle, y: near }, { x: far, y: near }, { x: far, y: middle - 4 }], width: WIDTH },
      { points: [{ x: far, y: middle }, { x: far, y: far }, { x: middle + 4, y: far }], width: WIDTH },
      { points: [{ x: middle, y: far }, { x: near, y: far }, { x: near, y: middle + 4 }], width: WIDTH },
      { points: [{ x: near, y: middle }, { x: near, y: near }, { x: middle - 4, y: near }], width: WIDTH },
    ],
  };
}
