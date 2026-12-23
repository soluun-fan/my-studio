import { describe, expect, it } from "vitest";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { deelSpecOf } from "@/lib/deel/deelSpecOf";
import { draftDeel } from "@/lib/deel/draftDeel";
import { deelDesign } from "@/lib/garment/deelDesign";
import { walkedOutline } from "@/lib/garment/walkedOutline";
import { wearerOf } from "@/lib/garment/wearerOf";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import { draftDeelPattern } from "@/lib/pattern/draftDeelPattern";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { PatternPiece, Point } from "@/types/pattern";

// Owner, 2026-12-23: "what the patterns show on the deel didn't match what showed in 3D". The 3D parts are cut from the same draft
// as the paper: every edge they share has the paper's length, and the cloth they use is the cloth the paper cuts (D-97).
const spec = deelSpecOf(DEEL_DEMO_INPUT, 76);
const draft = draftDeel(deelInputOf(spec));
const design = deelDesign(spec, clothFormOf(wearerOf(spec, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" })).mannequin);
const pattern = draftDeelPattern(spec);

const area = (p: Point[]) => Math.abs(p.reduce((sum, a, i) => sum + a.x * p[(i + 1) % p.length].y - p[(i + 1) % p.length].x * a.y, 0) / 2);
const netOf = (piece: PatternPiece) => [piece.start, ...piece.outline.map(({ to }) => to)];
const piece2d = (id: string) => pattern.pieces.find((piece) => piece.id === id)!;
const part = (key: string) => design.pieces.find((piece) => piece.key === key)!;
/** A 3D edge's length, mm. */
const edge = (key: string, name: string) => polylineLength(part(key).edges.find((e) => e.name === name)!.points) * 1000;
/** Along the quarter's sewing line (mm) between two of its points. */
const body = netOf(piece2d("deelBody")).map(({ x, y }) => ({ x: x * 10, y: y * 10 }));
const at = (p: Point) => body.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1e-3);
const along = (from: number, to: number) => polylineLength(body.slice(from, to + 1));
const P = draft.points;

describe("the deel in 3D is the deel on paper", () => {
  it("has the quarter's edges on every body panel and sleeve", () => {
    const [B, H, C2, D, A2] = [at(P.B), at(P.H), at(P.C2), at(P.D), at(P.A2)]; // centre and shoulder meet the neck: below
    expect(edge("deelInnerFront", "hem")).toBeCloseTo(along(B, H), 1);
    expect(edge("deelBack", "hem")).toBeCloseTo(2 * along(B, H), 1);
    expect(edge("deelBack", "sideLeft")).toBeCloseTo(along(H, C2), 1);
    expect(edge("deelBack", "underarmLeft") + edge("deelSleeveOuter", "under")).toBeCloseTo(along(C2, D), 1);
    expect(edge("deelSleeveOuter", "wrist")).toBeCloseTo(along(D, A2), 1);
  });

  // The 3D neck on the sewing line (branch deel-2d3d-neck) changes the drape: on until its deel drape tests have run (D-97).
  it.skip("sews its necks on the paper's sewing line, the back hollowed into the back", () => {
    const [B, A2] = [at(P.B), at(P.A2)];
    expect(edge("deelInnerFront", "centre")).toBeCloseTo(along(0, B), 1);
    expect(edge("deelBack", "shoulderLeft") + edge("deelSleeveOuter", "fold")).toBeCloseTo(polylineLength([body[A2], body[A2 + 1]]), 1);
    const frontNeck = polylineLength([...body.slice(at(P.A2) + 1), body[0]]);
    expect(edge("deelOuterFront", "neckLeft")).toBeCloseTo(frontNeck, 1);
    expect(edge("deelInnerFront", "neckRight")).toBeCloseTo(frontNeck, 1);
    expect(edge("deelBack", "neck")).toBeCloseTo(2 * polylineLength(draft.neckSeam.back), 0);
    const neck = part("deelBack").edges[0].points;
    expect(Math.min(...neck.map(({ y }) => y))).toBeGreaterThanOrEqual(0);
  });

  it.skip("has the paper collar: its base the neck's length, the knot's join and the free corner", () => {
    const base = edge("deelCollar", "neckInner") + edge("deelCollar", "neckBack") + edge("deelCollar", "neckOuter");
    expect(base).toBeCloseTo(2 * polylineLength(draft.collar.base), 0);
    expect(base).toBeCloseTo(edge("deelOuterFront", "neckLeft") + edge("deelBack", "neck") + edge("deelInnerFront", "neckRight"), 0);
    const join = piece2d("deelCollar").marks!.find(({ label }) => label === "collarJoin")!.points;
    expect(edge("deelCollar", "frontLeft")).toBeCloseTo(Math.abs(join[1].y - join[0].y) * 10, 1);
    expect(edge("deelCollar", "top")).toBeCloseTo(2 * Math.max(...draft.collar.outline.map(({ x }) => x)) - 2 * 15, 0);
  });

  it.skip("uses the cloth the paper cuts: the quarter four times and the inner энгэр", () => {
    const cloth3d = design.pieces.filter(({ key }) => key !== "deelCollar" && key !== "sash").reduce((sum, p) => sum + area(walkedOutline(p.edges)), 0) * 1e4;
    const cloth2d = 4 * area(netOf(piece2d("deelBody"))) + area(netOf(piece2d("deelInnerEnger")));
    expect(Math.abs(cloth3d - cloth2d) / cloth2d).toBeLessThan(0.002);
  });
});
