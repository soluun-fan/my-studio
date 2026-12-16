import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { finishPiece } from "@/lib/pattern/finishPiece";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { offsetPolygon } from "@/lib/pattern/offsetPolygon";
import type { GarmentKind, PieceDraft, Point } from "@/types/pattern";

const kinds: GarmentKind[] = ["tee", "dress", "skirt", "pants"];
const distanceToLine = (p: Point, a: Point, dir: Point) => Math.abs((p.x - a.x) * dir.y - (p.y - a.y) * dir.x) / Math.hypot(dir.x, dir.y);
const mirror = (p: Point, a: Point, b: Point) => {
  const d = { x: b.x - a.x, y: b.y - a.y }, len2 = d.x * d.x + d.y * d.y;
  const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / len2;
  const foot = { x: a.x + d.x * t, y: a.y + d.y * t };
  return { x: 2 * foot.x - p.x, y: 2 * foot.y - p.y };
};
const oversizedSkirt = (): PieceDraft => {
  const spec = applyGarmentKind(DEFAULT_SPEC, "skirt");
  return draftPattern({ ...spec, style: { ...spec.style, fit: "oversized" } }).pieces.find((piece) => piece.id === "skirtFront")!;
};

describe("seam allowance per edge (plan B6)", () => {
  it("hem corners are turned back by default (D-47); everything else is cut exactly as before", () => {
    for (const kind of kinds) for (const piece of draftPattern(applyGarmentKind(DEFAULT_SPEC, kind)).pieces) {
      const { points, edgeKinds } = flattenOutline(piece.start, piece.outline);
      const before = offsetPolygon(points, edgeKinds.map((k) => (k === "fold" ? 0 : k === "hem" ? 2.5 : piece.allowance)));
      const hasHem = piece.outline.some((segment) => segment.isHem);
      if (!hasHem) expect(piece.cutPoints, `${kind} ${piece.id}`).toEqual(before);
      // Every corner mitred by hand, at the usual widths: exactly the old cut, so only the hem corners changed.
      const mitred = Object.fromEntries(piece.outline.map((segment, i) => [i, { width: segment.isHem ? 2.5 : piece.allowance, corner: "mitred" as const }]));
      expect(finishPiece(piece, piece.allowance, mitred).cutPoints, `${kind} ${piece.id}`).toEqual(before);
    }
  });

  it("an edge's own width moves only its cut line, and a fold edge never gets one", () => {
    const skirt = oversizedSkirt();
    const cut = finishPiece(skirt, 1, { 0: { width: 3 }, 4: { width: 2 } });
    const top = { a: skirt.start, dir: { x: 1, y: 0 } };
    const topCut = cut.cutPoints.filter((p) => p.y < -1);
    expect(topCut.length).toBeGreaterThan(0);
    for (const p of topCut) expect(distanceToLine(p, top.a, top.dir)).toBeCloseTo(3, 9);
    expect(Math.min(...cut.cutPoints.map((p) => p.x))).toBeCloseTo(0, 9);
  });

  it("squared: the next edge's allowance ends square to its seam at the corner", () => {
    const skirt = oversizedSkirt();
    const { points, segmentOf } = flattenOutline(skirt.start, skirt.outline);
    const corner = points[segmentOf.indexOf(3)];
    const hemDir = { x: skirt.outline[3].to.x - corner.x, y: skirt.outline[3].to.y - corner.y };
    const cut = finishPiece(skirt, 1, { 2: { width: 1, corner: "squared" } }).cutPoints;
    const k = cut.findIndex((p) => Math.hypot(p.x - corner.x, p.y - corner.y) < 3 && distanceToLine(p, corner, hemDir) > 2.4);
    const [square, hemEnd] = [cut[k - 1], cut[k]];
    expect(((hemEnd.x - square.x) * hemDir.x + (hemEnd.y - square.y) * hemDir.y) / Math.hypot(hemDir.x, hemDir.y)).toBeCloseTo(0, 9);
    expect(distanceToLine(hemEnd, corner, hemDir)).toBeCloseTo(2.5, 9);
  });

  it("turned back (the default): on the flared skirt the turned-up hem lies on the side seam allowance, a mitre would not", () => {
    const skirt = oversizedSkirt();
    const { points, segmentOf } = flattenOutline(skirt.start, skirt.outline);
    const corner = points[segmentOf.indexOf(3)], hemEnd = skirt.outline[3].to;
    const sideFrom = points[segmentOf.indexOf(3) - 1];
    const sideDir = { x: corner.x - sideFrom.x, y: corner.y - sideFrom.y }, len = Math.hypot(sideDir.x, sideDir.y);
    const sideCutAt = { x: corner.x + (sideDir.y / len) * 1, y: corner.y - (sideDir.x / len) * 1 };
    const offSideCut = (p: Point) => distanceToLine(mirror(p, corner, hemEnd), sideCutAt, sideDir);

    const mitred = finishPiece(skirt, 1, { 2: { width: 1, corner: "mitred" } }).cutPoints.filter((p) => distanceToLine(p, corner, { x: hemEnd.x - corner.x, y: hemEnd.y - corner.y }) > 2.4 && p.x > corner.x - 3);
    expect(offSideCut(mitred[0])).toBeGreaterThan(1);
    const turned = finishPiece(skirt, 1).cutPoints;
    const hemCorner = turned.find((p) => distanceToLine(p, corner, { x: hemEnd.x - corner.x, y: hemEnd.y - corner.y }) > 2.4 && p.x > corner.x - 3)!;
    expect(offSideCut(hemCorner)).toBeLessThan(1e-9);
  });
});
