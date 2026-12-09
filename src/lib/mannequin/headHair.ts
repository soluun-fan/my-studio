import { Vector3 } from "three";
import type { MannequinGender } from "@/types/garment3d";
import type { DrawnSurface } from "@/types/mannequin";
import { aboveHairline } from "./aboveHairline";
import { gridIndex } from "./gridIndex";
import { skullCentre } from "./skullCentre";
import { skullReach } from "./skullReach";

/** Rows from the point the hair is combed to outwards, how many of them reach the hairline, strands round it, and how coarsely the skull is felt. */
const ROWS = 61;
const TO_HAIRLINE = 56;
const COLUMNS = 360;
const EVERY = { row: 2, column: 5 };
/** How far (radians) from that point the skull is felt: past the nape and forehead. */
const REACH = 2.75;
/** This far (radians) past the hairline the shell is well under the skin, and ends. */
const HIDDEN = 0.08;
/** Where the hair is combed to (radians up from straight back), how thick it lies (m), and how deep the comb's furrows are (m). */
const STYLE = { female: { up: 0.12, thick: 0.0055, furrow: 0.0005 }, male: { up: 1.1, thick: 0.009, furrow: 0.0006 } };
/** A knot at that point, for the woman: half its width and depth (m). */
const KNOT = { radius: 0.031, depth: 0.023, rows: 41 };

const smooth = (t: number) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };
/** Strands of uneven width, the same all round the head. */
const strands = (turn: number) => 0.4 * Math.sin(47 * turn) + 0.35 * Math.sin(71 * turn + 1.3) + 0.25 * Math.sin(103 * turn + 4);

/**
 * Hair as a sculptor makes it: a smooth shell over the skull, combed back to one point. It is thickest on top and dips under the skin at
 * the hairline, so that its edge is the clean line where the two meet.
 */
export function headHair(face: DrawnSurface, eye: Vector3, gender: MannequinGender): DrawnSurface {
  const { up, thick, furrow } = STYLE[gender];
  const centre = skullCentre(eye.y, eye.z);
  const pole = new Vector3(0, Math.sin(up), -Math.cos(up)), aside = new Vector3(1, 0, 0), over = new Vector3().crossVectors(pole, aside);
  const direction = (row: number, column: number) => {
    const away = (row / (ROWS - 1)) * REACH, turn = (column / COLUMNS) * 2 * Math.PI;
    return pole.clone().multiplyScalar(Math.cos(away)).addScaledVector(aside, Math.sin(away) * Math.cos(turn)).addScaledVector(over, Math.sin(away) * Math.sin(turn));
  };
  const reach = skullReach(face, centre);
  const felt = Array.from({ length: (ROWS - 1) / EVERY.row + 1 }, (_, row) => Array.from({ length: COLUMNS / EVERY.column }, (_, column) => reach(direction(row * EVERY.row, column * EVERY.column))));
  // Below the head's own skin the neck goes on the way it was going.
  felt.forEach((around, row) => around.forEach((far, column) => { if (far === 0 && row > 1) around[column] = 2 * felt[row - 1][column] - felt[row - 2][column]; }));
  const skull = (row: number, column: number) => {
    const r = Math.min(felt.length - 2, Math.floor(row / EVERY.row)), c = Math.floor(column / EVERY.column), next = (c + 1) % (COLUMNS / EVERY.column), s = row / EVERY.row - r, t = column / EVERY.column - c;
    return (felt[r][c] * (1 - t) + felt[r][next] * t) * (1 - s) + (felt[r + 1][c] * (1 - t) + felt[r + 1][next] * t) * s;
  };
  const inHair = (row: number, column: number) => {
    return aboveHairline(direction(row, column).multiplyScalar(skull(row, column)).add(centre), eye.y, centre.z);
  };
  // Every strand ends exactly on the hairline, so that its edge is a line and not the steps of a grid.
  const edges = Array.from({ length: COLUMNS }, (_, column) => {
    let from = 0;
    while (from < ROWS - 2 && inHair(from + 1, column) > 0) from++;
    let to = from + 1;
    for (let halving = 0; halving < 16; halving++) { const middle = (from + to) / 2; if (inHair(middle, column) > 0) from = middle; else to = middle; }
    return to;
  });
  const position: number[] = [], past = (HIDDEN / REACH) * (ROWS - 1);
  for (let step = 0; step < ROWS; step++) for (let column = 0; column < COLUMNS; column++) {
    const row = step <= TO_HAIRLINE ? (step / TO_HAIRLINE) * edges[column] : Math.min(ROWS - 1, edges[column] + ((step - TO_HAIRLINE) / (ROWS - 1 - TO_HAIRLINE)) * past);
    const way = direction(row, column), skin = skull(row, column), inside = step === TO_HAIRLINE ? 0 : inHair(row, column);
    const lies = inside < 0 ? Math.max(-0.012, inside * 0.8) : thick * (1 - Math.exp(-inside / 0.012)) + furrow * strands((column / COLUMNS) * 2 * Math.PI) * smooth(inside / 0.012) * smooth(row / 8);
    position.push(...way.multiplyScalar(skin + lies).add(centre).toArray());
  }
  const index = [...gridIndex(ROWS, COLUMNS)];
  if (gender === "male") return { position, index, shown: index.length };
  const middle = pole.clone().multiplyScalar(skull(0, 0) + thick + KNOT.depth * 0.45).add(centre), first = position.length / 3;
  for (let row = 0; row < KNOT.rows; row++) for (let column = 0; column < COLUMNS; column++) {
    const away = (row / (KNOT.rows - 1)) * Math.PI, turn = (column / COLUMNS) * 2 * Math.PI;
    const wound = 1 + Math.sin(away) * (0.03 * Math.sin(5 * away + turn) + 0.008 * Math.sin(34 * away + 3 * turn));
    position.push(...middle.clone().addScaledVector(pole, Math.cos(away) * KNOT.depth * wound)
      .addScaledVector(aside, Math.sin(away) * Math.cos(turn) * KNOT.radius * wound).addScaledVector(over, Math.sin(away) * Math.sin(turn) * KNOT.radius * wound).toArray());
  }
  for (const point of gridIndex(KNOT.rows, COLUMNS)) index.push(first + point);
  return { position, index, shown: index.length };
}
