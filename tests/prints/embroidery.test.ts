import { describe, expect, it } from "vitest";
import { savedDesignSchema } from "@/app/(main)/studio/_features/savedDesignSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { withEmbroidery } from "@/lib/prints/withEmbroidery";

const front = draftPattern(DEFAULT_SPEC).pieces.find(({ id }) => id === "front")!;

describe("embroidered хээ on a piece (D-72)", () => {
  it("adds an өлзий in the middle of the piece, as a graphic that keeps what it is, and saves with the design", () => {
    const spec = withEmbroidery(DEFAULT_SPEC, front, "olzii", "#d9a13b", "Өлзий");
    const mark = spec.graphics![0];
    expect(mark).toMatchObject({ id: "graphic-1", piece: "front", width: 8, aspect: 1, angle: 0, motif: { khee: "olzii" } });
    expect(mark.x).toBeCloseTo((front.bounds.minX + front.bounds.maxX) / 2, 6);
    expect(mark.src.startsWith("data:image/svg+xml;base64,")).toBe(true);
    const read = savedDesignSchema.parse({ spec, fabricHex: null });
    expect(read.spec.graphics?.[0].motif).toEqual({ khee: "olzii" });
  });
  it("gives each mark its own id and stops at the graphics a design keeps", () => {
    let spec = DEFAULT_SPEC;
    for (let k = 0; k < GRAPHIC.most + 2; k++) spec = withEmbroidery(spec, front, "khas", "#000000", "Хас");
    expect(spec.graphics).toHaveLength(GRAPHIC.most);
    expect(new Set(spec.graphics!.map(({ id }) => id)).size).toBe(GRAPHIC.most);
  });
});
