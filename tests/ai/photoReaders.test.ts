import { describe, expect, it, vi } from "vitest";
import { AiError } from "@/lib/ai/AiError";
import { askChunks } from "@/lib/ai/askChunks";
import { photoAsk } from "@/lib/ai/photoAsk";
import { readChunks } from "@/lib/ai/readChunks";
import { readerChain } from "@/lib/ai/readerChain";
import { readingOf } from "@/lib/ai/readingOf";
import { coreAskSchema } from "@/lib/ai/schema/coreAskSchema";
import type { AskReader, TeePhotoReading } from "@/types/ai";

vi.mock("server-only", () => ({}));

const PHOTO = { data: "AAAA", mediaType: "image/png" } as const;
const field = <Value>(value: Value) => ({ value, confidence: "high", source: "detected" }) as const;
const READING: TeePhotoReading = {
  garment: "tee",
  fit: field("regular"),
  neckline: field("crew"),
  skirtShape: field("straight"), sleeveStyle: field("setIn"),
  sleeve: field("short"),
  bodyLength: field("regular"),
  collar: field("none"), deelCollar: field("stand"), deelSleeveEnd: field("plain"), deelOpening: field("right"), lengthClass: field("medium"),
  fabric: field("jersey"), hemShape: field("straight"), beltWidth: field("narrow"), trimColour: field("none"), knotButtons: field("none"), cuff: field("plain"), trimWidth: field("line"), sashPattern: field("plain"), beltKind: field("sash"), sideSlits: field("none"), legShape: field("straight"), clothKind: field("knit"), clothWeight: field("medium"), clothDrape: field("soft"), clothSheen: field("matt"), clothStretch: field("some"), clothSurface: field("smooth"),
  print: field("plain"), lowerGarment: field("none"), lowerFit: field("regular"), lowerLength: field("long"),
  garmentBox: { left: 100, top: 100, right: 900, bottom: 900 },
  details: [],
};

/** What the core reading asks of `READING`; the extras take their defaults there. */
const CORE_OF_READING = Object.fromEntries(Object.keys(coreAskSchema.shape).map((key) => [key, READING[key as keyof TeePhotoReading]]));
const answers = (name: AskReader["name"], answer: () => Promise<unknown>) => ({ name, ask: vi.fn(answer) }) satisfies AskReader;
const failing = (name: AskReader["name"], code: AiError["code"]) => answers(name, () => Promise.reject(new AiError(code, 503)));

describe("photo reader order", () => {
  it("lists Claude, Gemini, Groq and Ollama, each only with its key, Ollama always last", () => {
    expect(readerChain({}).map((reader) => reader.name)).toEqual(["ollama"]);
    expect(readerChain({ GROQ_API_KEY: "g", GEMINI_API_KEY: "m" }).map((reader) => reader.name)).toEqual(["gemini", "groq", "ollama"]);
    const all = { ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "m", GROQ_API_KEY: "g" };
    expect(readerChain(all).map((reader) => reader.name)).toEqual(["claude", "gemini", "groq", "ollama"]);
    expect(readerChain({ GEMINI_API_KEY: "  " }).map((reader) => reader.name)).toEqual(["ollama"]);
  });
});

/** The core reading as the photo route reads it (D-88): its chunks asked at once down the chain, joined into one reading. */
const readWithFallback = (readers: AskReader[], photo: typeof PHOTO, signal?: AbortSignal) => readChunks(readers, askChunks(photoAsk(photo)), true, signal).then(readingOf);
/** How many chunks the core reading is asked in: each reader that is asked is asked once per chunk. */
const CHUNKS = askChunks(photoAsk(PHOTO)).length;

describe("the core reading down the reader chain, in chunks (D-88)", () => {
  it("returns the first reader's valid answer without asking the others", async () => {
    const later = answers("groq", () => Promise.resolve(READING));
    await expect(readWithFallback([answers("gemini", () => Promise.resolve(READING)), later], PHOTO)).resolves.toMatchObject(CORE_OF_READING);
    expect(later.ask).not.toHaveBeenCalled();
  });

  it("passes on a failure or a used-up limit to the next reader", async () => {
    const readers = [failing("claude", "not_configured"), failing("gemini", "busy"), answers("groq", () => Promise.resolve(READING))];
    await expect(readWithFallback(readers, PHOTO)).resolves.toMatchObject(CORE_OF_READING);
    for (const reader of readers) expect(reader.ask).toHaveBeenCalledTimes(CHUNKS);
  });

  it("rejects an answer the schema does not allow and asks the next reader", async () => {
    const bad = answers("gemini", () => Promise.resolve({ ...READING, fabric: field("cardboard") }));
    const next = answers("ollama", () => Promise.resolve(READING));
    await expect(readWithFallback([bad, next], PHOTO)).resolves.toMatchObject(CORE_OF_READING);
    expect(next.ask).toHaveBeenCalled();
  });

  it("reports the most useful reason when every reader fails", async () => {
    const bad = answers("groq", () => Promise.resolve({ garment: "hat" }));
    await expect(readWithFallback([failing("gemini", "busy"), bad, failing("ollama", "not_configured")], PHOTO)).rejects.toMatchObject({ code: "busy" });
    await expect(readWithFallback([bad, failing("ollama", "not_configured")], PHOTO)).rejects.toMatchObject({ code: "unreadable", status: 502 });
    await expect(readWithFallback([failing("ollama", "not_configured")], PHOTO)).rejects.toMatchObject({ code: "not_configured" });
  });

  it("stops at once when the request is cancelled", async () => {
    const stop = new AbortController();
    const first = answers("gemini", () => {
      stop.abort();
      return Promise.reject(new Error("aborted"));
    });
    const next = answers("ollama", () => Promise.resolve(READING));
    await expect(readWithFallback([first, next], PHOTO, stop.signal)).rejects.toThrow("aborted");
    expect(next.ask).not.toHaveBeenCalled();
  });
});
