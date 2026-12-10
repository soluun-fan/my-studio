import { Vector3 } from "three";
import type { MannequinHeads, Surface } from "@/types/mannequin";
import type { cutNeck } from "./cutNeck";
import { drawnPatch } from "./drawnPatch";
import { eggHead } from "./eggHead";
import { evenColumn } from "./evenColumn";
import { liftNeck } from "./liftNeck";
import { relaxEyelids } from "./relaxEyelids";

/** The person's own features come in over this much (m) above the neck cut; below it head and body are one skin. */
const FADE = 0.015;
/** The head reaches this far (m) down over the body it is drawn on, so no gap can show. */
const OVERLAP = 0.015;
/** An eyeball (m): it fills the model's eye sockets to the lids. */
const EYE = 0.0125;
const MARKER_POINTS = 8;

/**
 * The heads a body is drawn with. Its skin (`whole`) is smoothed like a mannequin's, which wipes a face away, so the head takes the
 * features of the body before that (`unsmoothed`, whose eye joints start at the points `eyeMarkers`).
 */
export function drawnHeads(whole: Surface, unsmoothed: Float64Array, neck: ReturnType<typeof cutNeck>, eyeMarkers: number[]): MannequinHeads {
  const skin = whole.positions.slice(), above = (v: number) => neck.above(whole.positions[v * 3 + 1], whole.positions[v * 3 + 2]);
  for (let i = 0; i < skin.length; i++) skin[i] += (unsmoothed[i] - skin[i]) * Math.min(1, Math.max(0, above(Math.floor(i / 3)) / FADE));
  const eyes = eyeMarkers.map((first) => {
    const centre = new Vector3();
    for (let k = 0; k < MARKER_POINTS; k++) centre.add(new Vector3().fromArray(unsmoothed, (first + k) * 3));
    return centre.multiplyScalar(1 / MARKER_POINTS);
  });
  relaxEyelids(skin, eyes, EYE);
  const round = evenColumn(neck.rim.map((point) => [neck.surface.positions[point * 3], neck.surface.positions[point * 3 + 2]]));
  // Measured before anything moves.
  const heights = Float64Array.from({ length: skin.length / 3 }, (_, v) => above(v));
  liftNeck(skin, (v) => heights[v], round);
  const face = drawnPatch({ ...whole, positions: skin }, (v) => above(v) + OVERLAP);
  return {
    bodyIndexCount: neck.surface.triangles.length, face, egg: eggHead(face, eyes[0].y, eyes[0].z, neck),
    eyes: { centres: eyes.map(({ x, y, z }) => [x, y, z]), radius: EYE },
  };
}
