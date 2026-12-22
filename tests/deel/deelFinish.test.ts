import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { draftDeel } from "@/lib/deel/draftDeel";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftDeelPattern } from "@/lib/pattern/draftDeelPattern";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { PatternPiece, Point } from "@/types/pattern";

// D-74: the deel's edgings and facings (DT11 p.110–112, DT9 p.27).
const DEEL = applyGarmentKind(DEFAULT_SPEC, "deel");
const draft = draftDeel(deelInputOf(DEEL));
const pieces = draftDeelPattern(DEEL).pieces;
const piece = (id: string) => pieces.find((p) => p.id === id)!;
const points = ({ start, outline }: PatternPiece) => [start, ...outline.map((segment) => segment.to)];
const inside = ({ x, y }: Point, polygon: Point[]) =>
  polygon.reduce((isIn, a, i) => { const b = polygon[(i + 1) % polygon.length]; return (a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !isIn : isIn; }, false);
// The quarter block in cm, and a band's free edge (its second half), unfolded onto the quarter.
const quarter = draft.outline.map(({ x, y }) => ({ x: x / 10, y: y / 10 }));
// The middle of a band (its label, halfway across it), unfolded onto the quarter.
const freeEdge = (id: string) => [piece(id).labelAt].map(({ x, y }) => ({ x: Math.abs(x), y: Math.abs(y) + 0.01 }));

describe("the deel's edgings and facings (D-74)", () => {
  it("cuts every edging on the bias 2 cm wide (0.5 + 0.5 + 1, DT11 p.110), with nothing added", () => {
    for (const id of ["deelCollarEdging", "deelOpeningEdging", "deelHemEdging", "deelSleeveEdging"]) {
      expect(piece(id).bounds.maxY - piece(id).bounds.minY, id).toBeCloseTo(2, 5);
      const ys = piece(id).cutPoints.map(({ y }) => y);
      expect(Math.max(...ys) - Math.min(...ys), id).toBeCloseTo(2, 5);
    }
  });

  it("makes the hem edging as long as the five quarters' hems, its ends turned in", () => {
    const b = draft.outline.findIndex((p) => p.x === draft.points.B.x && p.y === draft.points.B.y), h = draft.outline.findIndex((p) => p === draft.points.H || (p.x === draft.points.H.x && p.y === draft.points.H.y));
    const hem = polylineLength(draft.outline.slice(b, h + 1)) / 10;
    expect(piece("deelHemEdging").bounds.maxX - piece("deelHemEdging").bounds.minX).toBeCloseTo(5 * hem + 2, 5);
    expect(piece("deelSleeveEdging").bounds.maxX).toBeCloseTo((2 * (draft.points.D.y - draft.points.A2.y)) / 10 + 2, 5);
  });

  it("lays every facing 7 cm (DT9 p.27: 6–8) into the garment, the opening's on the outer front's side of the энгэр", () => {
    for (const id of ["deelHemFacing", "deelInnerHemFacing", "deelSleeveFacing", "deelOpeningFacing"]) {
      for (const p of freeEdge(id)) expect(inside(p, quarter), `${id} ${p.x} ${p.y}`).toBe(true);
    }
    const enger = draft.enger.map(({ x, y }) => ({ x: x / 10, y: y / 10 }));
    const engerY = (x: number) => { const k = enger.findIndex((p, i) => i > 0 && p.x >= x); const [a, b] = [enger[Math.max(0, k - 1)], enger[Math.max(1, k)]]; return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1); };
    for (const p of freeEdge("deelOpeningFacing")) expect(p.y).toBeGreaterThan(engerY(p.x));
    // On the sewing line: 7 cm square to the hem at its middle (B, where the hem is level).
    const net = points(piece("deelInnerHemFacing")), atB = net.filter(({ x }) => Math.abs(x) < 1e-6).map(({ y }) => y);
    expect(Math.max(...atB) - Math.min(...atB)).toBeCloseTo(7, 5);
  });

  it("cuts two sleeve and two hem facings, and leaves the sleeve ends to the цомбон cuff when chosen", () => {
    expect(piece("deelSleeveFacing").cut).toBe("pair");
    expect(piece("deelHemFacing").cut).toBe("pair");
    const cuffed = draftDeelPattern({ ...DEEL, style: { ...DEEL.style, deelCuff: "pointed" } }).pieces.map((p) => p.id);
    expect(cuffed).toContain("deelCuff");
    expect(cuffed).not.toContain("deelSleeveEdging");
    expect(cuffed).not.toContain("deelSleeveFacing");
  });
});

describe("the deel's facings' cut lines (D-74)", () => {
  it("adds every facing's allowance outside it", () => {
    for (const id of ["deelHemFacing", "deelInnerHemFacing", "deelSleeveFacing", "deelOpeningFacing"]) {
      const net = points(piece(id)), xs = net.map(({ x }) => x), cutXs = piece(id).cutPoints.map(({ x }) => x);
      expect(Math.max(...cutXs) - Math.min(...cutXs), id).toBeGreaterThan(Math.max(...xs) - Math.min(...xs) + 1.5);
    }
  });
});
