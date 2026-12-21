import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { withTie } from "@/lib/trims/withTie";
import { garmentCrossings } from "./garmentCrossings";

// Ready-made trims, ties (owner, 2026-12-17): a strip sewn by its top to the middle of a picked edge, hanging from there.
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const pattern = draftPattern(DEFAULT_SPEC);
const front = pattern.pieces.find(({ id }) => id === "front")!;
const HEM = { piece: "front" as const, index: front.outline.findIndex((segment) => segment.isHem) };
const SPEC = withTie(DEFAULT_SPEC, pattern, HEM, { x: pattern.width + 5, y: 0 }, "Tie 1")!;

describe("a tie sewn to an edge", () => {
  it("adds one strip, cut with the seam allowance, and one seam from its top to the edge's middle; refuses an edge that isn't there", () => {
    expect(HEM.index).toBeGreaterThanOrEqual(0);
    expect(SPEC.freePieces).toHaveLength(1);
    expect(SPEC.freePieces![0]).toMatchObject({ id: "free-1", allowance: DEFAULT_SPEC.style.seamAllowance, name: "Tie 1", trim: { kind: "tie" } });
    const seam = SPEC.seams!.added[0];
    expect(seam.a[0]).toMatchObject({ piece: "front", from: { segment: HEM.index }, to: { segment: HEM.index } });
    expect(seam.a[0].from.at).toBeLessThan(0.5);
    expect(seam.a[0].to.at).toBeGreaterThan(0.5);
    expect(seam.b[0].piece).toBe("free-1");
    expect(specSchema.safeParse(SPEC).success).toBe(true);
    expect(withTie(DEFAULT_SPEC, pattern, { piece: "front", index: 99 }, { x: 0, y: 0 }, "Tie")).toBeUndefined();
    expect(withTie(SPEC, draftPattern(SPEC), HEM, { x: 0, y: 0 }, "Tie 2")!.freePieces!.map(({ id }) => id)).toEqual(["free-1", "free-2"]);
  });

  describe("draped", () => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec: SPEC, fabric: "jersey", mannequin: MANNEQUIN });
    const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
    const heights = (key: string) => Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1);

    it("hangs from the hem: its top at the hem, the rest below it, nothing through anything", () => {
      expect(Array.from(p).every(Number.isFinite)).toBe(true);
      const hem = Math.min(...heights("front")), tie = heights("free-1");
      const said = JSON.stringify({ hem, top: Math.max(...tie), bottom: Math.min(...tie) });
      expect(Math.abs(Math.max(...tie) - hem), said).toBeLessThan(0.04);
      // 40 cm long: hanging, its bottom well below the hem (resting on nothing but the air).
      expect(hem - Math.min(...tie), said).toBeGreaterThan(0.3);
      expect(garmentCrossings(p, mesh.triangles)).toBe(0);
    });
  });
}, 600000);
