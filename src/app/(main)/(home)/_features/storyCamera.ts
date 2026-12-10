import type { ClothState } from "@/types/clothStory";
import { storySpan } from "./storySpan";

type Key = [progress: number, position: [number, number, number], target: [number, number, number]];

/**
 * Camera path (metres, cloth space) keyed to the story: loose cloth seen whole, down to the folded quarter for the
 * drawing and the cut, back out to the open cloth, round to three-quarters for the garment, then face to face.
 */
const KEYS: Key[] = [
  [0, [1.1, -0.7, 5.3], [0, -0.05, 0]],
  [0.12, [0.3, -0.3, 4.6], [0.1, -0.2, 0]],
  [0.26, [0.62, -0.75, 3.15], [0.38, -0.62, 0]],
  [0.36, [0.55, -0.8, 2.9], [0.38, -0.62, 0]],
  [0.48, [0.95, -1.05, 2.95], [0.38, -0.62, 0]],
  [0.58, [0.3, -0.4, 4.7], [0.05, -0.15, 0]],
  [0.67, [0, -0.1, 5.4], [0, 0, 0]],
  [0.8, [2.1, -0.25, 3.0], [0, -0.6, 0]],
  [0.9, [1.0, -0.35, 3.3], [0, -0.55, 0]],
  [1, [0, -0.4, 3.45], [0, -0.58, 0]],
];

const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Camera position and target at progress `p`, eased between neighbouring keys. */
export function storyCamera(p: number): ClothState["camera"] {
  const next = KEYS.findIndex(([at]) => at >= p);
  if (next <= 0) return { position: KEYS[0][1], target: KEYS[0][2] };
  const [from, fromPosition, fromTarget] = KEYS[next - 1];
  const [to, toPosition, toTarget] = KEYS[next];
  const t = storySpan(p, from, to);
  return { position: mix(fromPosition, toPosition, t), target: mix(fromTarget, toTarget, t) };
}
