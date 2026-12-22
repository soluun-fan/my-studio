import { beforeEach, describe, expect, it, vi } from "vitest";
import { AiError } from "@/lib/ai/AiError";
import { analyseTeePhoto } from "@/lib/ai/analyseTeePhoto";
import { readDecorations } from "@/lib/ai/readDecorations";
import { decorationsAskSchema } from "@/lib/ai/schema/decorationsAskSchema";
import type { AskReader, PhotoReader, ReaderAsk } from "@/types/ai";

vi.mock("server-only", () => ({}));
const chain = vi.hoisted(() => ({ readers: [] as AskReader[] }));
vi.mock("@/lib/ai/readerChain", () => ({ readerChain: () => chain.readers }));

const PHOTO = { data: "AAAA", mediaType: "image/png" } as const;
const field = <Value>(value: Value) => ({ value, confidence: "high", source: "detected" }) as const;
const READING = {
  garment: "tee", fit: field("regular"), neckline: field("crew"), skirtShape: field("straight"), sleeveStyle: field("setIn"), sleeve: field("short"), bodyLength: field("regular"),
  collar: field("none"), deelCollar: field("stand"), deelSleeveEnd: field("plain"), deelOpening: field("right"), lengthClass: field("medium"), fabric: field("jersey"), hemShape: field("straight"),
  beltWidth: field("narrow"), trimColour: field("none"), knotButtons: field("none"), cuff: field("plain"), trimWidth: field("line"), sashPattern: field("plain"), beltKind: field("sash"),
  sideSlits: field("none"), legShape: field("straight"), clothKind: field("knit"), clothWeight: field("medium"), clothDrape: field("soft"), clothSheen: field("matt"), clothStretch: field("some"),
  clothSurface: field("smooth"), print: field("plain"), garmentBox: { left: 100, top: 100, right: 900, bottom: 900 }, details: [],
};
const box = { left: 400, top: 300, right: 480, bottom: 380 };
const MANY = Array.from({ length: 9 }, (_, at) => ({ kind: "flower", on: "front", box: { ...box, left: 40 * at, right: 40 * at + 30 } }));
const isDecorationsAsk = (ask: ReaderAsk) => ask.schema === decorationsAskSchema;

/** A reader answering the main reading with `READING` and the decorations request with `decorations` (or failing it). */
function readerOf(name: AskReader["name"], decorations: () => Promise<unknown>) {
  const asked = { reading: 0, decorations: 0 };
  const reader: AskReader = {
    name,
    ask: (ask) => {
      if (!isDecorationsAsk(ask)) return (asked.reading++, Promise.resolve(READING));
      asked.decorations++;
      return decorations();
    },
  };
  return { reader, asked };
}

describe("decorations asked in a request of their own (D-86)", () => {
  beforeEach(() => { chain.readers = []; });

  it("are asked once per photo beside the reading asked twice, and joined to the first reading, more than six kept", async () => {
    const { reader, asked } = readerOf("claude", () => Promise.resolve({ decorations: MANY }));
    chain.readers = [reader];
    const { reading, second } = await analyseTeePhoto(PHOTO);
    // The core reading's two chunks twice and the extras' two chunks once (D-87, D-88), the decorations once: 7 requests a photo.
    expect(asked).toEqual({ reading: 6, decorations: 1 });
    expect(reading.decorations).toHaveLength(9);
    expect(reading.garment).toBe("tee");
    expect(second?.decorations).toBeUndefined();
  });

  it("a failing decorations reader passes to the next; every one failing still returns the reading, without decorations", async () => {
    const failing = readerOf("claude", () => Promise.reject(new AiError("bad_image", 400)));
    const next = readerOf("gemini", () => Promise.resolve({ decorations: [{ kind: "badge", on: "back", box }] }));
    chain.readers = [failing.reader, next.reader];
    expect((await analyseTeePhoto(PHOTO)).reading.decorations).toEqual([{ kind: "badge", on: "back", box }]);
    chain.readers = [readerOf("claude", () => Promise.reject(new AiError("busy", 503))).reader];
    const { reading } = await analyseTeePhoto(PHOTO);
    expect(reading.garment).toBe("tee");
    expect(reading.decorations).toBeUndefined();
  });

  it("readDecorations never throws, drops the odd entry and keeps an empty list as none", async () => {
    const answering = (answer: () => Promise<unknown>): PhotoReader => ({ name: "groq", read: answer });
    await expect(readDecorations([answering(() => Promise.reject(new Error("down")))], PHOTO)).resolves.toEqual([]);
    await expect(readDecorations([answering(() => Promise.resolve({ decorations: [] }))], PHOTO)).resolves.toEqual([]);
    const mixed = { decorations: [{ kind: "sequins", on: "front", box }, { kind: "lace", on: "hem", box: { left: 900, top: 950, right: 1200, bottom: 990 } }] };
    await expect(readDecorations([answering(() => Promise.resolve(mixed))], PHOTO)).resolves.toEqual([{ kind: "lace", on: "hem", box: { left: 900, top: 950, right: 1000, bottom: 990 } }]);
    const stop = new AbortController();
    stop.abort();
    await expect(readDecorations([answering(() => Promise.resolve({ decorations: MANY }))], PHOTO, stop.signal)).resolves.toEqual([]);
  });
});
