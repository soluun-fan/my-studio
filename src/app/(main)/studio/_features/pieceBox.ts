import type { ShownPiece } from "@/types/shaping";

/** A piece's size in its pattern (m), and the pattern point at a share (0–1) of its width from the left and of its height from the top. */
export function pieceBox({ uv }: ShownPiece) {
  let [left, right, bottom, top] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < uv.length; i += 2) { left = Math.min(left, uv[i]); right = Math.max(right, uv[i]); bottom = Math.min(bottom, uv[i + 1]); top = Math.max(top, uv[i + 1]); }
  const width = right - left, height = top - bottom;
  return {
    pointAt: (x: number, y: number) => ({ u: left + x * width, v: top - y * height }),
    shareAt: (u: number, v: number) => ({ x: (u - left) / width, y: (top - v) / height }),
  };
}
