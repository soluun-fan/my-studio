import { describe, expect, it } from "vitest";
import { drapedParts } from "@/lib/garment/drapedParts";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { settleGarment } from "@/lib/garment/settleGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { VIEWER } from "@/lib/constants";
import type { PieceContacts } from "@/types/layers";
import type { GarmentSpec, PieceDraft } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";
import { VIDEO_TOP } from "./videoTop";

// The owner's CLO video, steps 2–3 (docs/research/clo-master-plan.md, "The owner's CLO video"), at engine level: four flat
// panels drawn by hand, mirrored with sewing (B7), sewn into a sleeveless top and draped; then a curve bent in 2D and the
// garment re-cut in place. Asserted as a seamstress would look at it.
const MANNEQUIN = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const HALVES = ["free-1", "free-2", "free-3", "free-4"];
/** The drafted tee every spec still has, switched off (D2, CLO's Deactivate): the drawn top is draped alone, as in the video. */
const TEE_OFF: PieceContacts = Object.fromEntries(draftPattern(VIDEO_TOP).pieces.filter(({ id }) => !HALVES.includes(id)).map(({ id }) => [id, { state: "off" }]));
/** Height (y), side to side (|x|), front to back (z): averages over `count` particles from `first`, and the lowest and highest (m). */
const shapeOf = (p: ArrayLike<number>, first = 0, count = p.length / 3) => {
  let y = 0, side = 0, z = 0, low = Infinity, high = -Infinity;
  for (let v = first; v < first + count; v++) {
    y += p[v * 3 + 1]; side += Math.abs(p[v * 3]); z += p[v * 3 + 2];
    low = Math.min(low, p[v * 3 + 1]); high = Math.max(high, p[v * 3 + 1]);
  }
  return { y: y / count, side: side / count, z: z / count, low, high };
};
const pieceOf = (spec: GarmentSpec, id: string) => draftPattern(spec).pieces.find((piece) => piece.id === id)!;
const pointsOf = (piece: PieceDraft) => flattenOutline(piece.start, piece.outline).points;
const lowestOf = (piece: PieceDraft) => Math.max(...pointsOf(piece).map(({ y }) => y));

describe("video step 2: four drawn panels, mirrored with sewing, sewn into a sleeveless top", () => {
  const { design, cut, mesh, positions: p } = settleGarment({ spec: VIDEO_TOP, fabric: "jersey", mannequin: MANNEQUIN, pieceContacts: TEE_OFF });
  // The settled cloth is welded: a seam's two sides share one particle. Each piece reads its own through `particleOf`.
  const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
  const hungOf = (key: string) => shapeOf(parts.get(key)!);
  const keys = design.pieces.map(({ key }) => key);
  const looseOwner = new Map<number, string>(), sewnOf = new Map<number, number>(), sewnOwner = new Map<number, string>();
  design.pieces.forEach(({ key }, k) => cut.panels[k].particleOf.forEach((v, local) => {
    looseOwner.set(cut.first[k] + local, key);
    sewnOf.set(cut.first[k] + local, v);
    if (!sewnOwner.has(v)) sewnOwner.set(v, key);
  }));

  it("cuts four halves and sews eight seams: shoulders and sides copied onto the mirrors, one centre front, one centre back", () => {
    expect(HALVES.every((key) => keys.includes(key))).toBe(true);
    const sewn = design.seams.filter(({ a, b }) => HALVES.includes(a[0]) && HALVES.includes(b[0]));
    const pairs = new Set(sewn.map(({ a, b }) => [a[0], b[0]].sort().join("+")));
    expect([...pairs].sort()).toEqual(["free-1+free-2", "free-1+free-3", "free-2+free-4", "free-3+free-4"]);
  });

  it("hangs on the body: nothing has fallen, the shoulders rest at the shoulders, the hem below the waist", () => {
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
    // Laid with its top at the neck: each half's top still rests there (on the shoulders), its hem 50–75 cm below.
    for (const key of HALVES) {
      const hung = hungOf(key), said = `${key}: ${JSON.stringify(hung)}`;
      expect(Math.abs(hung.high - VIEWER.neckY), said).toBeLessThan(0.06);
      expect(hung.high - hung.low, said).toBeGreaterThan(0.5);
      expect(hung.high - hung.low, said).toBeLessThan(0.75);
      // Each half wraps round the body, not out to the side of it.
      expect(hung.side, said).toBeLessThan(0.25);
    }
  });

  it("no cloth passes through cloth", () => {
    const where = new Map<string, number>();
    const count = garmentCrossings(p, mesh.triangles, ([a], t) => {
      const pair = [sewnOwner.get(a), sewnOwner.get(mesh.triangles[t])].sort().join(" through ");
      where.set(pair, (where.get(pair) ?? 0) + 1);
    });
    expect(count, JSON.stringify([...where])).toBe(0);
  });

  it("the side, shoulder and centre seams are closed", () => {
    const { a, b } = cut.threads;
    const ours = Array.from(a, (from, s) => [from, b[s]]).filter((ends) => ends.every((v) => HALVES.includes(looseOwner.get(v)!)));
    expect(ours.length).toBeGreaterThan(40);
    const worst = new Map<string, number>();
    for (const ends of ours) {
      const [u, w] = ends.map((v) => sewnOf.get(v)!), pair = ends.map((v) => looseOwner.get(v)).join("+");
      worst.set(pair, Math.max(worst.get(pair) ?? 0, Math.hypot(...[0, 1, 2].map((axis) => p[u * 3 + axis] - p[w * 3 + axis]))));
    }
    expect(Math.max(...worst.values()), JSON.stringify([...worst])).toBeLessThan(0.012);
  });

  it("the mirrored halves hang alike: same height, same reach round the body, same hem", () => {
    for (const [one, other] of [["free-1", "free-2"], ["free-3", "free-4"]]) {
      const [left, right] = [hungOf(one), hungOf(other)];
      expect(Math.abs(left.y - right.y)).toBeLessThan(0.015);
      expect(Math.abs(left.low - right.low)).toBeLessThan(0.015);
      expect(Math.abs(left.side - right.side)).toBeLessThan(0.015);
      expect(Math.abs(left.z - right.z)).toBeLessThan(0.015);
    }
  });
}, 600000);

describe("video step 3: edit in 2D while the 3D keeps running", () => {
  const front = pieceOf(VIDEO_TOP, "free-1");
  const hem = outlineSegments(front)[4];
  /** The front half's hem bent 4 cm down in its middle (B2, Edit Curve Point), on the source only. */
  const bent: GarmentSpec = { ...VIDEO_TOP, outlineEdits: { "free-1": { shapes: { [`${hem.start.name}/0`]: { kind: "curve", c1: { x: 0, y: 4 }, c2: { x: 0, y: 4 } } } } } };

  it("bending a curve on the source half bends its linked mirror the same way (B7)", () => {
    const [source, mirror] = [pieceOf(bent, "free-1"), pieceOf(bent, "free-2")];
    expect(lowestOf(source) - lowestOf(front)).toBeGreaterThan(2);
    expect(lowestOf(mirror)).toBeCloseTo(lowestOf(source), 6);
    const widths = (piece: PieceDraft) => { const xs = pointsOf(piece).map(({ x }) => x); return Math.max(...xs) - Math.min(...xs); };
    expect(widths(mirror)).toBeCloseTo(widths(source), 6);
  });

  it("the bent pattern is cut into the hanging cloth in place: it falls from where it hung, rests, both front halves longer", () => {
    const wearer = wearerOf(VIDEO_TOP, MANNEQUIN);
    const body = meshOfMannequin(buildMannequin(wearer));
    const cloth = new LiveCloth({ spec: VIDEO_TOP, fabric: "jersey", pieceContacts: TEE_OFF, wearer, body, relaxed: body });
    /** Steps until still (at most 360 × 8 substeps or 6 minutes); says how far it got, so a stuck cloth fails with a reason. */
    const rest = (what: string) => {
      const started = Date.now();
      let step = 0;
      for (; step < 360 * 8 && cloth.phase !== "still" && Date.now() - started < 360000; step++) cloth.step();
      expect(cloth.phase, `${what}: ${step} steps in ${Math.round((Date.now() - started) / 1000)} s`).toBe("still");
    };
    const hemOf = (key: string) => { const part = cloth.parts.find((one) => one.key === key)!; return shapeOf(cloth.frame().positions, part.first, part.count).low; };
    rest("sewn and settled");
    const before = HALVES.map(hemOf);
    cloth.recut(bent);
    expect(cloth.phase).toBe("falling");
    rest("re-cut and settled");
    expect(cloth.frame().positions.every(Number.isFinite)).toBe(true);
    const after = HALVES.map(hemOf);
    // Both front halves (source and mirror) hang lower by about the bend; the backs keep their length.
    for (const k of [0, 1]) expect(before[k] - after[k]).toBeGreaterThan(0.01);
    expect(Math.abs(before[0] - after[0] - (before[1] - after[1]))).toBeLessThan(0.015);
    for (const k of [2, 3]) expect(Math.abs(before[k] - after[k])).toBeLessThan(0.015);
  }, 900000);

  it.todo("split a piece (B9 cut & sew along a B4 cut line): the two parts stay sewn and hang as the whole did; Claude 2-T2 builds B9");
});
