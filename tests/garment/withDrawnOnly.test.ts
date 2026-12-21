import { describe, expect, it } from "vitest";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { withDrawnOnly } from "@/lib/pattern/withDrawnOnly";
import type { GarmentSpec } from "@/types/pattern";
import type { Seam } from "@/types/sewing";
import { VIDEO_TOP } from "./videoTop";

// Handover item 5, the studio's "Start from nothing" (2D Pattern menu): what the spec keeps and drops.
const span = (piece: Seam["a"][number]["piece"]) => ({ piece, from: { segment: 0, at: 0 }, to: { segment: 0, at: 1 } });
const TO_TEE: Seam = { id: "user-9", a: [span("free-1")], b: [span("front")], from: "user" };
const EDITED: GarmentSpec = {
  ...VIDEO_TOP,
  pointMoves: { front: { a: { x: 1, y: 0 } }, "free-1": { b: { x: 0, y: 1 } } },
  pieceScales: { sleeve: 1.1 },
  arrangement: { front: "trunk.front.chest", "free-1-pair": "trunk.back.chest" },
  seams: { added: [...(VIDEO_TOP.seams?.added ?? []), TO_TEE], removed: ["front~back~side"] },
  internalLines: [{ id: "line-1", piece: "front", start: { x: 0, y: 0 }, path: [{ kind: "line", to: { x: 5, y: 5 } }], isClosed: false }],
};

describe("start from nothing", () => {
  const drawn = withDrawnOnly(EDITED, true);

  it("drops the drafted pieces' hand edits and every seam touching them; keeps the drawn pieces and their own seams", () => {
    expect(drawn.isDrawnOnly).toBe(true);
    expect(drawn.pointMoves).toEqual({ "free-1": { b: { x: 0, y: 1 } } });
    expect(drawn.pieceScales).toBeUndefined();
    expect(drawn.arrangement).toEqual({ "free-1-pair": "trunk.back.chest" });
    expect(drawn.internalLines).toBeUndefined();
    expect(drawn.seams?.removed).toEqual([]);
    expect(drawn.seams?.added.map(({ id }) => id)).toEqual(VIDEO_TOP.seams?.added.map(({ id }) => id));
    expect(drawn.freePieces).toBe(EDITED.freePieces);
    expect(draftPattern(drawn).pieces.every(({ id }) => id.startsWith("free-"))).toBe(true);
  });

  it("is one step either way: on twice is the same spec, off brings the draft back", () => {
    expect(withDrawnOnly(drawn, true)).toBe(drawn);
    const back = withDrawnOnly(drawn, false);
    expect(back.isDrawnOnly).toBeUndefined();
    expect(draftPattern(back).pieces.some(({ id }) => id === "front")).toBe(true);
  });

  it("picking a garment, even the same kind, drafts it again with the drawn pieces kept", () => {
    const tee = applyGarmentKind(drawn, "tee");
    expect(tee.isDrawnOnly).toBeUndefined();
    expect(tee.freePieces).toBe(drawn.freePieces);
    expect(applyGarmentKind(VIDEO_TOP, "tee")).toBe(VIDEO_TOP);
  });
});

describe("started from nothing, before any piece is drawn", async () => {
  const { estimateYardage } = await import("@/lib/pattern/estimateYardage");
  const { DEFAULT_SPEC } = await import("@/lib/constants");
  it("needs no fabric", () => {
    const empty = estimateYardage(draftPattern({ ...DEFAULT_SPEC, isDrawnOnly: true }));
    expect([empty.lengthCm, empty.meters, empty.yards]).toEqual([0, 0, 0]);
  });
});

describe("a garment started from nothing is saved as such", async () => {
  const { DEFAULT_SPEC } = await import("@/lib/constants");
  const { savedDesignSchema } = await import("@/app/(main)/studio/_features/savedDesignSchema");
  it("survives autosave and the project file", () => {
    expect(savedDesignSchema.parse({ spec: { ...DEFAULT_SPEC, isDrawnOnly: true }, fabricHex: null }).spec.isDrawnOnly).toBe(true);
  });
});
