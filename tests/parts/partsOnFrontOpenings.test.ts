import { describe, expect, it } from "vitest";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import { partGarment } from "./partGarments";

// A jacket and a deel open down the front, and parts on them are not drape-tested: they keep any part in the spec but are drafted without it.
describe.each(["jacket", "deel"] as const)("generated parts on a %s", (kind) => {
  const parts = [{ kind: "edge", on: "sleeveHem", depth: 8, gather: 1.6, flare: 1 }, { kind: "patch", on: "front", at: { x: 0.3, y: 0.5 }, width: 10, depth: 10 }] as const;
  it("are left out of the pattern", () => {
    const spec = partGarment(kind, [...parts]), plain = partGarment(kind, []);
    expect(partEdgesOf(spec)).toEqual([]);
    expect(draftPattern(spec).pieces.map(({ id }) => id)).toEqual(draftPattern(plain).pieces.map(({ id }) => id));
    expect(draftPattern(plain).pieces.length).toBeGreaterThan(1);
  });
});
