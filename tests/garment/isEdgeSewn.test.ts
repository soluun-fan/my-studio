import { describe, expect, it } from "vitest";
import { measureSeams } from "@/app/(main)/studio/_features/measureSeams";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { isEdgeSewn } from "@/lib/trims/isEdgeSewn";
import { withTie } from "@/lib/trims/withTie";

// Sewing ▸ Tie is greyed on an edge sewn already: the drape leaves a seam on a sewn edge out, so the tie would fall free.
const pattern = draftPattern(DEFAULT_SPEC);
const front = pattern.pieces.find(({ id }) => id === "front")!;
const at = (name: string) => ({ piece: "front" as const, index: front.outline.findIndex((segment) => segment.edge === name) });
const HEM = { piece: "front" as const, index: front.outline.findIndex((segment) => segment.isHem) };
const ids = measureSeams(DEFAULT_SPEC).flatMap((group) => group.ids);

describe("an edge sewn already", () => {
  it("is the side seam, the shoulder and the neckline of the tee's front, not its hem", () => {
    for (const name of ["side", "shoulder", "neck", "armhole"]) expect(isEdgeSewn(DEFAULT_SPEC, pattern, at(name), ids), name).toBe(true);
    expect(isEdgeSewn(DEFAULT_SPEC, pattern, HEM, ids)).toBe(false);
  });

  it("is no longer sewn once its drafted seam is unpicked", () => {
    const side = ids.filter((id) => id.startsWith("front.side"));
    expect(isEdgeSewn({ ...DEFAULT_SPEC, seams: { added: [], removed: side } }, pattern, at("side"), ids)).toBe(false);
  });

  it("is the hem once a tie is sewn to it by hand", () => {
    const tied = withTie(DEFAULT_SPEC, pattern, HEM, { x: pattern.width + 5, y: 0 }, "Tie 1")!;
    expect(isEdgeSewn(tied, draftPattern(tied), HEM, ids)).toBe(true);
  });
});
