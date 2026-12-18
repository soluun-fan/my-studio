import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { withTackedTie } from "@/lib/trims/withTackedTie";
import { garmentCrossings } from "./garmentCrossings";

// A tie on an edge sewn already (PA-T5, 2026-12-18: a tie on the side seam was left out and fell to the floor): tacked onto the
// seam instead, it hangs from there.
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const pattern = draftPattern(DEFAULT_SPEC);
const front = pattern.pieces.find(({ id }) => id === "front")!;
const SIDE = { piece: "front" as const, index: outlineSegments(front).findIndex(({ segment }) => segment.edge === "side") };
const tied = withTackedTie(DEFAULT_SPEC, pattern, SIDE, { x: pattern.width + 5, y: 0 }, "Tie 1")!;

describe("a tie tacked onto a sewn seam", () => {
  it("adds the strip with no seam, at the side, one layer out, with three fast tacks from its top to the edge's middle", () => {
    expect(SIDE.index).toBeGreaterThanOrEqual(0);
    expect(tied.spec.freePieces).toHaveLength(1);
    expect(tied.spec.seams).toEqual(DEFAULT_SPEC.seams);
    const tacks = tied.contact.tacks!;
    expect(tacks).toHaveLength(3);
    expect(tacks.every((tack) => tack.strength === 1 && "piece" in tack.to && tack.to.piece === "front")).toBe(true);
    expect(tied.contact.layer).toBe(1);
    expect(tied.spec.arrangement).toEqual({ [tied.piece]: "trunk.left.waist" });
  });

  const { design, cut, mesh, positions } = settleGarment({ spec: tied.spec, fabric: "jersey", mannequin: MANNEQUIN, pieceContacts: { [tied.piece]: tied.contact } });
  const tie = drapedParts(design, cut, positions).find(({ key }) => key === tied.piece)!.position;
  const heights = Array.from(tie).filter((_, k) => k % 3 === 1);

  it("hangs from the side seam: off the floor, 40 cm long, nothing through anything", () => {
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
    const top = Math.max(...heights), bottom = Math.min(...heights);
    expect(bottom, JSON.stringify({ top, bottom })).toBeGreaterThan(0.2);
    expect(top - bottom).toBeGreaterThan(0.25);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  });
}, 600000);
