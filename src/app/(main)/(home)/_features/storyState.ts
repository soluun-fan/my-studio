import type { ClothState } from "@/types/clothStory";
import { STORY_BEATS as B } from "./storyBeats";
import { storyCamera } from "./storyCamera";
import { storySpan } from "./storySpan";

/** Curl radius (mm) while a fold is moving; it tightens to a crease as the fold closes. */
const CURL = 85;
const WEAR_CURL = 120;
/** Closed creases keep a little thickness, so stacked layers never share a plane (mm). */
const CREASE = { shoulder: 3, centre: 9 };

const span = (p: number, [from, to]: readonly [number, number]) => storySpan(p, from, to);

/**
 * The cloth at scroll progress `p` (0..1): loose cloth → folded in four → quarter drawn → cut → opened whole → folded
 * over the shoulder as a garment → seams, энгэр and collar → turning on its rod. Scrolling back runs it backwards.
 * `time` (s) only drives the wind on the loose cloth and the idle sway; `turn` (rad) is extra turn once finished.
 */
export function storyState(p: number, time: number, turn = 0): ClothState {
  const shut = span(p, B.foldShoulder) * (1 - span(p, B.openShoulder));
  const worn = span(p, B.wear);
  const shoulder = Math.PI * Math.max(shut, worn);
  const centre = Math.PI * span(p, B.foldCentre) * (1 - span(p, B.openCentre));
  const loose = 1 - storySpan(p, 0.04, 0.13);
  const sway = Math.sin(time * 0.35) * 0.06 * loose;

  return {
    shoulder,
    shoulderRadius: Math.max(CREASE.shoulder, (worn > shut ? WEAR_CURL : CURL) * Math.sin(shoulder)),
    centre,
    centreRadius: Math.max(CREASE.centre, CURL * Math.sin(centre)),
    ripple: 55 * loose,
    inflate: span(p, B.inflate),
    draw: span(p, B.draw),
    chalk: storySpan(p, B.draw[0] - 0.02, B.draw[0] + 0.01) * (1 - span(p, [B.fall[1], B.openCentre[1]])),
    cut: span(p, B.cut),
    fall: span(p, B.fall),
    dye: span(p, B.dye),
    trim: span(p, B.trim),
    rod: span(p, B.rod),
    folds: 1 - span(p, [B.foldCentre[1] - 0.02, B.foldCentre[1] + 0.02]),
    tilt: [-0.5 * loose + sway * 0.5, -0.62 * loose + sway, 0.2 * loose],
    spin: Math.PI * 2 * span(p, B.turn) + turn,
    camera: storyCamera(p),
  };
}
