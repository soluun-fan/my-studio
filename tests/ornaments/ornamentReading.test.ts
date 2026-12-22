import { describe, expect, it } from "vitest";
import { readingToParts } from "@/lib/parts/readingToParts";
import { withDescribedParts } from "@/lib/parts/withDescribedParts";
import { addedPartsReadingSchema } from "@/lib/ai/schema/addedPartsReadingSchema";
import type { TeePhotoReading } from "@/types/ai";
import { ornamentGarment } from "./ornamentGarment";

type ReadPart = NonNullable<TeePhotoReading["parts"]>[number];
const read = (name: ReadPart["name"], on: ReadPart["on"], depth: ReadPart["depth"] = "medium"): ReadPart => ({ name, on, depth, gather: "none", flare: "none", tiers: "one" });

describe("ornaments read from words (D-73)", () => {
  it("reads a deel's binding and knot buttons, one to a place", () => {
    const parts = readingToParts([read("binding", "opening", "narrow"), read("binding", "opening"), read("binding", "hem", "deep"), read("knot_buttons", "opening", "deep")], ornamentGarment("deel", []));
    expect(parts).toMatchObject([{ kind: "binding", on: "opening", width: 0.5 }, { kind: "binding", on: "hem", width: 2 }, { kind: "knots", on: "opening", count: 7 }]);
  });

  it("puts a bow read at the neckline high on the front, and appliqués on their side", () => {
    const spec = withDescribedParts(ornamentGarment("tee", []), [read("bow", "neckline", "narrow"), read("round_patch", "back")]);
    expect(spec.addedParts).toMatchObject([{ kind: "patch", look: "bow", on: "front", at: { y: 0.15 } }, { kind: "patch", look: "circle", on: "back" }]);
  });

  it("leaves out what the garment has no place for: no binding on a tee, no bow on a deel", () => {
    expect(readingToParts([read("binding", "hem")], ornamentGarment("tee", []))).toEqual([]);
    expect(readingToParts([read("bow", "front")], ornamentGarment("deel", []))).toEqual([]);
  });

  it("accepts the new words from a reader", () => {
    expect(addedPartsReadingSchema.safeParse([read("knot_buttons", "opening"), read("binding", "collar_edge"), read("diamond_patch", "front")]).success).toBe(true);
  });
});
