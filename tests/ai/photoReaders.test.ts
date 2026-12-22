import { describe, expect, it, vi } from "vitest";
import { AiError } from "@/lib/ai/AiError";
import { photoReaders } from "@/lib/ai/photoReaders";
import { readWithFallback } from "@/lib/ai/readWithFallback";
import type { PhotoReader, TeePhotoReading } from "@/types/ai";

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

const answers = (name: PhotoReader["name"], answer: () => Promise<unknown>): PhotoReader => ({ name, read: vi.fn(answer) });
const failing = (name: PhotoReader["name"], code: AiError["code"]) => answers(name, () => Promise.reject(new AiError(code, 503)));

describe("photo reader order", () => {
  it("lists Claude, Gemini, Groq and Ollama, each only with its key, Ollama always last", () => {
    expect(photoReaders({}).map((reader) => reader.name)).toEqual(["ollama"]);
    expect(photoReaders({ GROQ_API_KEY: "g", GEMINI_API_KEY: "m" }).map((reader) => reader.name)).toEqual(["gemini", "groq", "ollama"]);
    const all = { ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "m", GROQ_API_KEY: "g" };
    expect(photoReaders(all).map((reader) => reader.name)).toEqual(["claude", "gemini", "groq", "ollama"]);
    expect(photoReaders({ GEMINI_API_KEY: "  " }).map((reader) => reader.name)).toEqual(["ollama"]);
  });
});

describe("readWithFallback", () => {
  it("returns the first reader's valid answer without asking the others", async () => {
    const later = answers("groq", () => Promise.resolve(READING));
    await expect(readWithFallback([answers("gemini", () => Promise.resolve(READING)), later], PHOTO)).resolves.toEqual(READING);
    expect(later.read).not.toHaveBeenCalled();
  });

  it("passes on a failure or a used-up limit to the next reader", async () => {
    const readers = [failing("claude", "not_configured"), failing("gemini", "busy"), answers("groq", () => Promise.resolve(READING))];
    await expect(readWithFallback(readers, PHOTO)).resolves.toEqual(READING);
    for (const reader of readers) expect(reader.read).toHaveBeenCalledTimes(1);
  });

  it("rejects an answer the schema does not allow and asks the next reader", async () => {
    const bad = answers("gemini", () => Promise.resolve({ ...READING, fabric: field("cardboard") }));
    const next = answers("ollama", () => Promise.resolve(READING));
    await expect(readWithFallback([bad, next], PHOTO)).resolves.toEqual(READING);
    expect(next.read).toHaveBeenCalled();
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
    expect(next.read).not.toHaveBeenCalled();
  });
});
