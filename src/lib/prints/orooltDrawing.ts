import type { KheeDrawing, KheeStroke } from "@/types/prints";

const TILE = 32, MIDDLE = 16, SWING = 6.5, WIDTH = 2.2, HALO = 1.3, STEPS = 64, OVER_HALF = 2.4;
type At = { x: number; y: number };

const cord = (sign: 1 | -1, from: number, to: number): At[] =>
  Array.from({ length: STEPS + 1 }, (_, k) => {
    const x = from + ((to - from) * k) / STEPS;
    return { x, y: MIDDLE + sign * SWING * Math.sin((2 * Math.PI * x) / TILE) };
  });

/**
 * Ороолт (the winding cord), drawn from its construction (D-72): two cords swinging as opposite waves across the tile, crossing
 * at its middle and at its edges, over and under in turn, between two edge lines; one band to every 32 mm of the cloth.
 */
export function orooltDrawing(): KheeDrawing {
  const over = (sign: 1 | -1, at: number): KheeStroke => ({ points: cord(sign, at - OVER_HALF, at + OVER_HALF), width: WIDTH, halo: HALO });
  return {
    tileMm: TILE,
    strokes: [
      { points: [{ x: 0, y: 4 }, { x: TILE, y: 4 }], width: 1.2 },
      { points: [{ x: 0, y: 28 }, { x: TILE, y: 28 }], width: 1.2 },
      { points: cord(1, 0, TILE), width: WIDTH },
      { points: cord(-1, 0, TILE), width: WIDTH },
      over(1, MIDDLE), over(-1, 0), over(-1, TILE),
    ],
  };
}
