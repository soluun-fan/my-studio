import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { DrapeRequest } from "@/types/drape";
import type { UnderLayers, UnderLayerStore } from "@/types/outfit";

// An outfit's under-layers kept between requests (a server's disk): a fresh worker that finds them skips draping them, and the
// garment over them is the same to the bit. Heavy: run through scripts/heavy.sh.
const request: DrapeRequest = {
  spec: DEFAULT_SPEC, fabric: "jersey", quality: "fast",
  mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" },
  outfit: [{ spec: applyGarmentKind(DEFAULT_SPEC, "skirt"), fabric: "wool" }],
};

describe("under-layers kept between requests", () => {
  it("drapes the same garment over kept layers as over freshly draped ones, without draping them again", async () => {
    const kept = new Map<string, UnderLayers>();
    let reads = 0, writes = 0;
    const store: UnderLayerStore = { read: (key) => { reads++; return kept.get(key) ?? null; }, write: (key, below) => { writes++; kept.set(key, below); } };
    const fresh = (await import("@/lib/garment/drapeOutfit")).drapeOutfit(request, undefined, store);
    expect([reads, writes]).toEqual([1, 1]);
    // Another worker: nothing in its memory, the layers on "disk".
    vi.resetModules();
    let beats = 0;
    const again = (await import("@/lib/garment/drapeOutfit")).drapeOutfit(request, () => { beats++; }, store);
    expect([reads, writes]).toEqual([2, 1]);
    expect(JSON.stringify(again)).toBe(JSON.stringify(fresh));
    expect(beats).toBeGreaterThan(0);
  }, 1800000);
});
