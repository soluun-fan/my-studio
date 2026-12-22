import { readFileSync, readdirSync, existsSync } from "node:fs";
import { DECORATIONS_PROMPT } from "@/lib/ai/decorationsPrompt";
import { describe, expect, it, vi } from "vitest";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "@/lib/ai/teePhotoPrompt";
import { DECORATION_VALUES } from "@/lib/ai/decorationValues";
import { withReadableDecorations } from "@/lib/ai/withReadableDecorations";
import { withReadableParts } from "@/lib/ai/withReadableParts";

vi.mock("server-only", () => ({}));

/** Saved readings of the reference photos, when this machine has them (they hold no decorations: older readers). */
const SAVED = "/private/tmp/claude-501/s/493963428298/scratchpad/ref71/read";
const box = { left: 520, top: 300, right: 580, bottom: 360 };
const field = <Value>(value: Value) => ({ value, confidence: "high", source: "detected" }) as const;
/** A full reading of today's fields, for older saved readings to be laid over. */
const BASE = {
  garment: "tee", fit: field("regular"), neckline: field("crew"), skirtShape: field("straight"), sleeveStyle: field("setIn"), sleeve: field("short"), bodyLength: field("regular"),
  collar: field("none"), deelCollar: field("stand"), deelSleeveEnd: field("plain"), deelOpening: field("right"), lengthClass: field("medium"), fabric: field("jersey"), hemShape: field("straight"),
  beltWidth: field("narrow"), trimColour: field("none"), knotButtons: field("none"), cuff: field("plain"), trimWidth: field("line"), sashPattern: field("plain"), beltKind: field("sash"),
  sideSlits: field("none"), legShape: field("straight"), clothKind: field("knit"), clothWeight: field("medium"), clothDrape: field("soft"), clothSheen: field("matt"), clothStretch: field("some"),
  clothSurface: field("smooth"), print: field("plain"), garmentBox: { left: 100, top: 100, right: 900, bottom: 900 }, details: [],
};

describe("decorations named by the photo reader (D-82)", () => {
  // Asked in the main reading, the six boxed decorations grew Claude's answer grammar past its limit and every photo failed (400).
  it("are left out of the main reading's prompt; their own prompt names every kind and place", () => {
    expect(TEE_PHOTO_PROMPT).not.toContain("- decorations:");
    for (const word of [...DECORATION_VALUES.kind, ...DECORATION_VALUES.on]) expect(DECORATIONS_PROMPT).toContain(`"${word}"`);
  });

  it("keep only those in the agreed words, boxes put on the grid and turned the right way, no ceiling of six; none named is none", () => {
    const answer = withReadableDecorations({
      garment: "tee",
      decorations: [
        { kind: "applique", on: "front", box },
        { kind: "sequins", on: "front", box },
        { kind: "badge", on: "back", box: { left: 600, top: 400, right: 500, bottom: 300 } },
        { kind: "bow", on: "front", box: { left: 500, top: 300, right: 501, bottom: 302 } },
        { kind: "lace", on: "hem", box: { left: -20, top: 900.4, right: 80, bottom: 1040 } },
        ...Array.from({ length: 8 }, () => ({ kind: "flower", on: "collar", box })),
      ],
    }) as { decorations: { kind: string; box: typeof box }[] };
    expect(answer.decorations).toHaveLength(11);
    expect(answer.decorations[2].box).toEqual({ left: 0, top: 900, right: 80, bottom: 1000 });
    expect(answer.decorations[0].kind).toBe("applique");
    expect(answer.decorations[1]).toEqual({ kind: "badge", on: "back", box: { left: 500, top: 300, right: 600, bottom: 400 } });
    expect(withReadableDecorations({ garment: "tee" })).toEqual({ garment: "tee" });
    expect(withReadableDecorations({ garment: "tee", decorations: "lots" })).toEqual({ garment: "tee" });
  });

  it.skipIf(!existsSync(SAVED))("leave every saved reference reading as it was read (fields added since filled in): none of them names any", () => {
    for (const name of readdirSync(SAVED).filter((file) => file.endsWith(".json"))) {
      const { reading } = JSON.parse(readFileSync(`${SAVED}/${name}`, "utf8")) as { reading: Record<string, unknown> };
      const parsed = teePhotoReadingSchema.safeParse(withReadableDecorations(withReadableParts({ ...BASE, ...reading })));
      expect(parsed.success, name).toBe(true);
      expect(parsed.data?.decorations, name).toBeUndefined();
    }
  });

  it("a bad list costs the reading nothing; a good one is read", () => {
    const bad = teePhotoReadingSchema.safeParse({ ...BASE, decorations: [{ kind: 3 }] });
    expect(bad.success).toBe(true);
    expect(bad.data?.decorations).toBeUndefined();
    const good = teePhotoReadingSchema.safeParse(withReadableDecorations({ ...BASE, decorations: [{ kind: "lace", on: "hem", box }] }));
    expect(good.data?.decorations).toEqual([{ kind: "lace", on: "hem", box }]);
  });
});
