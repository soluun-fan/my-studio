import { beforeEach, describe, expect, it, vi } from "vitest";
import { AiError } from "@/lib/ai/AiError";
import { analyseTeePhoto } from "@/lib/ai/analyseTeePhoto";
import { EXTRA_READING_FIELDS } from "@/lib/ai/extraReadingFields";
import { askChunks } from "@/lib/ai/askChunks";
import { extrasAsk } from "@/lib/ai/extrasAsk";
import { photoAsk } from "@/lib/ai/photoAsk";
import { readChunks } from "@/lib/ai/readChunks";
import { coreAskSchema } from "@/lib/ai/schema/coreAskSchema";
import { extrasAskSchema } from "@/lib/ai/schema/extrasAskSchema";
import { z } from "zod";
import type { AskReader } from "@/types/ai";

vi.mock("server-only", () => ({}));
const chain = vi.hoisted(() => ({ readers: [] as AskReader[] }));
vi.mock("@/lib/ai/readerChain", () => ({ readerChain: () => chain.readers }));

const PHOTO = { data: "AAAA", mediaType: "image/png" } as const;
const field = <Value>(value: Value) => ({ value, confidence: "high", source: "detected" }) as const;
const CORE = {
  garment: "deel", fit: field("regular"), neckline: field("crew"), skirtShape: field("straight"), sleeveStyle: field("setIn"), sleeve: field("long"), bodyLength: field("regular"),
  collar: field("none"), lengthClass: field("long"), fabric: field("satin"), clothKind: field("woven"), clothWeight: field("medium"), clothDrape: field("soft"), clothSheen: field("glossy"),
  clothStretch: field("none"), clothSurface: field("smooth"), print: field("plain"), garmentBox: { left: 100, top: 100, right: 900, bottom: 900 }, details: [],
};
const EXTRAS = {
  hemShape: field("straight"), sideSlits: field("none"), legShape: field("straight"), beltWidth: field("wide"), trimColour: field("contrast"), knotButtons: field("several"),
  deelCollar: field("stand"), deelSleeveEnd: field("hoof_cuff"), cuff: field("contrast"), trimWidth: field("band"), sashPattern: field("brocade"), beltKind: field("sash"),
  deelOpening: field("right"), lowerGarment: field("none"), lowerFit: field("regular"), lowerLength: field("long"), placedMotif: field("none"),
  parts: [{ name: "binding", on: "opening", depth: "narrow", gather: "none", flare: "none", tiers: "one" }], garmentType: "deel",
};

/** A reader answering the core reading with `CORE`, the extras with `extras` and no decorations; it counts what it was asked. */
function readerOf(name: AskReader["name"], extras: () => Promise<unknown>) {
  const asked = { core: 0, extras: 0 };
  const reader: AskReader = {
    name,
    ask: ({ schema }) => {
      const keys = schema instanceof z.ZodObject ? Object.keys(schema.shape) : [];
      if (keys.length && keys.every((key) => key in coreAskSchema.shape)) return (asked.core++, Promise.resolve(CORE));
      if (keys.length && keys.every((key) => key in extrasAskSchema.shape)) return (asked.extras++, extras());
      return Promise.resolve({ decorations: [] });
    },
  };
  return { reader, asked };
}

describe("the reading's extras asked in a request of their own (D-87)", () => {
  beforeEach(() => { chain.readers = []; });

  it("the sample answers are what the two asks take", () => {
    expect(coreAskSchema.safeParse(CORE).success).toBe(true);
    expect(extrasAskSchema.safeParse(EXTRAS).success).toBe(true);
  });

  it("are asked once beside the core reading asked twice, and laid over both readings", async () => {
    const { reader, asked } = readerOf("claude", () => Promise.resolve(EXTRAS));
    chain.readers = [reader];
    const { reading, second } = await analyseTeePhoto(PHOTO);
    // Each ask in chunks of ten fields (D-88): the core's chunks twice, the extras' once.
    expect(asked).toEqual({ core: 2 * askChunks(photoAsk(PHOTO)).length, extras: askChunks(extrasAsk(PHOTO)).length });
    expect(asked).toEqual({ core: 4, extras: 2 });
    for (const one of [reading, second]) {
      expect(one?.garment).toBe("deel");
      expect(one?.deelSleeveEnd.value).toBe("hoof_cuff");
      expect(one?.trimColour.value).toBe("contrast");
      expect(one?.parts).toEqual(EXTRAS.parts);
    }
  });

  it("failing extras pass to the next reader; all failing leave the reading whole with the extras' defaults", async () => {
    const next = readerOf("gemini", () => Promise.resolve(EXTRAS));
    chain.readers = [readerOf("claude", () => Promise.reject(new AiError("bad_image", 400))).reader, next.reader];
    expect((await analyseTeePhoto(PHOTO)).reading.knotButtons.value).toBe("several");
    chain.readers = [readerOf("claude", () => Promise.reject(new AiError("bad_image", 400))).reader];
    const { reading } = await analyseTeePhoto(PHOTO);
    expect(reading.garment).toBe("deel");
    expect(reading.fabric.value).toBe("satin");
    expect([reading.deelSleeveEnd.value, reading.deelCollar.value, reading.deelOpening.value, reading.beltWidth.value, reading.trimColour.value]).toEqual(["plain", "stand", "right", "narrow", "none"]);
    expect([reading.hemShape.value, reading.sideSlits.value, reading.legShape.value, reading.lowerGarment?.value]).toEqual(["straight", "none", "straight", "none"]);
    expect(reading.parts).toBeUndefined();
  });

  it("the extras' chunks never throw, a partial answer is turned down and only an odd part dropped", async () => {
    const answering = (answer: () => Promise<unknown>): AskReader => ({ name: "groq", ask: answer });
    const readExtras = (readers: AskReader[], photo: typeof PHOTO) => readChunks(readers, askChunks(extrasAsk(photo)), false);
    await expect(readExtras([answering(() => Promise.reject(new Error("down")))], PHOTO)).resolves.toEqual({});
    await expect(readExtras([answering(() => Promise.resolve({ trimColour: field("contrast") }))], PHOTO)).resolves.toEqual({});
    const odd = await readExtras([answering(() => Promise.resolve({ ...EXTRAS, parts: [...EXTRAS.parts, { name: "cape" }] }))], PHOTO);
    expect(odd.parts).toEqual(EXTRAS.parts);
    expect(Object.keys(odd).sort()).toEqual([...EXTRA_READING_FIELDS].sort());
  });
});
