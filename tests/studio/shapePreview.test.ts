import { PerspectiveCamera } from "three";
import { describe, expect, it } from "vitest";
import { axisOnScreen } from "@/app/(main)/studio/_features/axisOnScreen";
import { edgeRings } from "@/app/(main)/studio/_features/edgeRings";
import { freeEdgeLines } from "@/app/(main)/studio/_features/freeEdgeLines";
import { fullnessPerCm } from "@/app/(main)/studio/_features/fullnessPerCm";
import { gripTravel } from "@/app/(main)/studio/_features/gripTravel";
import { hemDrop } from "@/app/(main)/studio/_features/hemDrop";
import { PART_RECIPES } from "@/app/(main)/studio/_features/partRecipes";
import { patchPanel } from "@/app/(main)/studio/_features/patchPanel";
import { ringPointToward } from "@/app/(main)/studio/_features/ringPointToward";
import { shapeGhosts } from "@/app/(main)/studio/_features/shapeGhosts";
import { stalePartIds } from "@/app/(main)/studio/_features/stalePartIds";
import { withRecipe } from "@/app/(main)/studio/_features/withRecipe";
import { withShape } from "@/app/(main)/studio/_features/withShape";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { ClothPieceId } from "@/types/freePiece";
import type { ShownPiece, Vec3 } from "@/types/shaping";

/** A half tube of cloth, facing the viewer or away: 40 cm wide in the pattern, from `top` to `bottom` (m). */
const panel = (pieceId: ClothPieceId, facing: 1 | -1, top = 1.4, bottom = 0.8, radius = 0.4 / Math.PI): ShownPiece => {
  const across = 21, down = 31, position: number[] = [], uv: number[] = [], index: number[] = [];
  for (let row = 0; row < down; row++) for (let k = 0; k < across; k++) {
    const share = k / (across - 1), turn = (share - 0.5) * Math.PI, y = top + ((bottom - top) * row) / (down - 1);
    position.push(Math.sin(turn) * radius * facing, y, Math.cos(turn) * radius * facing);
    uv.push((share - 0.5) * 0.4, y - top);
    if (row + 1 < down && k + 1 < across) { const a = row * across + k; index.push(a, a + across, a + 1, a + 1, a + across, a + across + 1); }
  }
  return { key: pieceId, pieceId, position, uv, index };
};
const PIECES = [panel("front", 1), panel("back", -1)];
const recipe = (id: string) => PART_RECIPES.find((one) => one.id === id)!;
const lowest = (points: Vec3[]) => Math.min(...points.map(([, y]) => y));

describe("finding the garment's edges on its cloth", () => {
  const rings = edgeRings(PIECES, [], 1.1);
  it("runs round the hem, and round the waist of a dress cut in one", () => {
    expect(rings.hem).toHaveLength(1);
    for (const [x, y, z] of rings.hem![0].points) { expect(y).toBeCloseTo(0.8, 2); expect(Math.hypot(x, z)).toBeCloseTo(0.4 / Math.PI, 1); }
    expect(rings.waist?.[0].centre[1]).toBeCloseTo(1.1, 1);
    expect(rings.sleeveHem).toEqual([]);
  });
  it("follows the hem's own cloth, not the side seams or the neckline, and stops where a part hides it", () => {
    const along = (lines: Vec3[]) => { let sum = 0; for (let i = 0; i < lines.length; i += 2) sum += Math.hypot(...lines[i].map((value, axis) => value - lines[i + 1][axis])); return sum; };
    const hem = freeEdgeLines("hem", PIECES, [], rings.hem!), parts = withRecipe(DEFAULT_SPEC, recipe("band"), "band").addedParts!;
    for (const [, y] of hem) expect(y).toBeCloseTo(0.8, 2);
    expect(along(hem)).toBeCloseTo(0.8, 1);
    // A part hanging from the hem does not hide the hem itself, and has a free edge of its own.
    const sewn = [...PIECES, panel("part-1" as ClothPieceId, 1, 0.8, 0.7), panel("part-1" as ClothPieceId, -1, 0.8, 0.7)].map((piece, i) => ({ ...piece, key: String(i) })), under = edgeRings(sewn, parts, 1.1);
    expect(along(freeEdgeLines("hem", sewn, parts, under.hem!))).toBeCloseTo(0.8, 1);
    for (const [, y] of freeEdgeLines("part-1", sewn, parts, under["part-1"]!)) expect(y).toBeCloseTo(0.7, 2);
  });
  it("puts grips on the side facing the camera", () => {
    expect(ringPointToward(rings.hem!, [0, 0, 1])?.at[2]).toBeGreaterThan(0.1);
    expect(ringPointToward(rings.hem!, [1, 0, 0])?.at[0]).toBeGreaterThan(0.1);
  });
});

describe("previewing what is not draped yet", () => {
  const edges = edgeRings(PIECES, [], 1.1), ghostsOf = (spec: typeof DEFAULT_SPEC) => shapeGhosts(spec, DEFAULT_SPEC, PIECES, edges);
  it("shows nothing while the cloth is as designed", () => expect(ghostsOf(DEFAULT_SPEC).sheets).toEqual([]));
  it("takes the old cloth of a changed part, and of what hangs from it, off the screen", () => {
    const two = [recipe("tier"), recipe("tier"), recipe("patch")].reduce((now, one) => withRecipe(now, one, one.id), DEFAULT_SPEC);
    expect(stalePartIds(two, two)).toEqual([]);
    expect(stalePartIds(withShape(two, { kind: "part", id: "part-2" }, "long", 30), two)).toEqual(["part-2"]);
    expect(stalePartIds(withShape(two, { kind: "length" }, "long", 60), two)).toEqual(["part-1", "part-2"]);
    expect(stalePartIds(DEFAULT_SPEC, two)).toEqual(["part-1", "part-2", "part-3"]);
  });
  it("hangs a part its depth below the hem, and a tier below that", () => {
    const spec = [recipe("tier"), recipe("tier")].reduce((now, one) => withRecipe(now, one, one.id), DEFAULT_SPEC), { sheets, rings } = ghostsOf(spec);
    expect(sheets.map(({ id }) => id)).toEqual(["part-1", "part-2"]);
    expect(lowest(rings["part-1"]![0].points)).toBeCloseTo(0.8 - 0.22, 1);
    expect(lowest(rings["part-2"]![0].points)).toBeCloseTo(0.8 - 0.44, 1);
    expect(hemDrop(spec.addedParts)).toBeCloseTo(0.44);
  });
  it("moves the hem with the length, up as well as down, and what hangs from it too", () => {
    for (const by of [10, -10]) {
      const { rings } = ghostsOf(withRecipe(withShape(DEFAULT_SPEC, { kind: "length" }, "long", DEFAULT_SPEC.measurements.length + by), recipe("band"), "band"));
      expect(lowest(rings.hem![0].points)).toBeCloseTo(0.8 - by / 100, 1);
      expect(lowest(rings["part-1"]![0].points)).toBeCloseTo(0.8 - by / 100 - 0.05, 1);
    }
  });
  it("lies outside the cloth it falls over", () => {
    const { sheets } = ghostsOf(withRecipe({ ...DEFAULT_SPEC, kind: "dress" }, recipe("peplum"), "peplum"));
    expect(sheets).toHaveLength(1);
    for (const [x, , z] of sheets[0].sheet.rows.at(-1)!) expect(Math.hypot(x, z)).toBeGreaterThan(0.4 / Math.PI);
  });
  it("lays a patch on the front, where its shares say", () => {
    const { sheets } = ghostsOf(withRecipe(DEFAULT_SPEC, recipe("patch"), "patch")), middle = sheets[0].sheet.rows[4][4];
    expect(middle[0]).toBeCloseTo(0, 2);
    expect(middle[1]).toBeCloseTo(1.4 - 0.6 * 0.35, 1);
    expect(middle[2]).toBeGreaterThan(0.4 / Math.PI);
  });
  it("reads a patch's place from the wearer's right to left, on the back and on either leg too", () => {
    // Seen from outside, a back's pattern runs the other way across the room than a front's.
    for (const piece of [...PIECES, { ...PIECES[0], pieceId: "pantsFront" as const, position: Array.from(PIECES[0].position, (value, i) => value + (i % 3 ? 0 : 0.2)) }]) {
      const { uvAt, shareAt } = patchPanel(piece), { u, v } = uvAt({ x: 0.8, y: 0.7 }), share = shareAt(u, v);
      expect([share.x, share.y]).toEqual([expect.closeTo(0.8), expect.closeTo(0.7)]);
      expect(u * (piece.pieceId === "back" ? -1 : 1)).toBeGreaterThan(0);
    }
    const sheet = (x: number) => ghostsOf({ ...DEFAULT_SPEC, addedParts: [{ id: "part-1", kind: "patch", source: "user", on: "back", at: { x, y: 0.5 }, width: 6, depth: 6 }] }).sheets[0].sheet.rows[4][4][0];
    expect(sheet(0.7)).toBeGreaterThan(0.02);
    expect(sheet(0.3)).toBeLessThan(-0.02);
  });
});

describe("pulling a grip", () => {
  it("follows the finger along the grip's own way, from any camera, and never races when seen end on", () => {
    const camera = new PerspectiveCamera(30, 1, 0.01, 20), size = { width: 800, height: 800 };
    camera.position.set(0, 1, 2); camera.lookAt(0, 1, 0); camera.updateMatrixWorld();
    const { axis, scale } = axisOnScreen(camera, size, [0, 1, 0], [0, -1, 0]);
    expect(axis.y).toBeCloseTo(scale, 1);
    expect(gripTravel({ x: 40, y: scale * 6 }, axis, scale)).toBeCloseTo(6, 1);
    expect(gripTravel({ x: 0, y: -scale * 6 }, axis, scale)).toBeCloseTo(-6, 1);
    const away = axisOnScreen(camera, size, [0.2, 1, 0], [0, 0, 1]);
    expect(Math.abs(gripTravel({ x: 100, y: 0 }, away.axis, away.scale))).toBeLessThan(100 / (away.scale * 0.44));
  });
  it("makes a wide edge fuller by what a circle that much wider would take", () => {
    const [hem] = edgeRings(PIECES, [], 1.1).hem!;
    expect(fullnessPerCm({ ...hem, points: hem.points.map(([x, y, z]) => [x * 2, y, z * 2]) }) * 12).toBeCloseTo(12 / (80 / Math.PI), 1);
  });
});
