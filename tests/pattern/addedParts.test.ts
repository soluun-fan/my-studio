import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { withAddedPart } from "@/lib/pattern/withAddedPart";
import { withPartChanged } from "@/lib/pattern/withPartChanged";
import { withoutAddedPart } from "@/lib/pattern/withoutAddedPart";

const ruffle = { kind: "edge", on: "hem", depth: 10, gather: 1.8, flare: 1, source: "photo" } as const;
const tiered = withAddedPart(withAddedPart(DEFAULT_SPEC, ruffle), { ...ruffle, on: "part-1" });

describe("generated parts", () => {
  it("adds parts with ids of their own, a tier hanging from the first", () => {
    expect(tiered.addedParts?.map(({ id, on }) => [id, on])).toEqual([["part-1", "hem"], ["part-2", "part-1"]]);
    expect(addedPartsSchema.safeParse(tiered.addedParts).success).toBe(true);
  });
  it("holds a drag inside the limits", () => {
    const pulled = withPartChanged(tiered, "part-1", { depth: 500, gather: 0 }).addedParts;
    expect(pulled?.[0]).toMatchObject({ depth: 60, gather: 1 });
    expect(pulled?.[1]).toMatchObject({ depth: 10 });
    expect(addedPartsSchema.safeParse(pulled).success).toBe(true);
  });
  it("each edge stops a drag, a recipe and a saved design at the same limits, a tier at those of the edge it hangs from", () => {
    const wild = { ...ruffle, depth: 500, gather: 9, flare: 9 };
    for (const on of ["neckline", "sleeveHem", "waist", "hem"] as const) {
      const most = ADDED_PART_LIMITS.on[on], full = { depth: most.depth.max, gather: most.gather.max, flare: most.flare.max };
      const added = withAddedPart(withAddedPart(DEFAULT_SPEC, { ...wild, on }), { ...wild, on: "part-1" });
      expect(added.addedParts).toMatchObject([full, full]);
      expect(addedPartsSchema.safeParse(added.addedParts).success).toBe(true);
      expect(withPartChanged(added, "part-2", { depth: 500 }).addedParts).toEqual(added.addedParts);
      expect(addedPartsSchema.safeParse([{ ...added.addedParts![0], depth: most.depth.max + 1 }]).success).toBe(false);
    }
  });
  it("takes a part's tiers away with it, back to the plain spec", () => {
    expect(withoutAddedPart(tiered, "part-2").addedParts).toHaveLength(1);
    expect(withoutAddedPart(tiered, "part-1")).toEqual(DEFAULT_SPEC);
  });
  it("refuses a part hanging from one that is missing, later or itself", () => {
    expect(addedPartsSchema.safeParse([{ ...ruffle, id: "part-1", on: "part-1" }]).success).toBe(false);
    expect(addedPartsSchema.safeParse([...tiered.addedParts!].reverse()).success).toBe(false);
  });
});
