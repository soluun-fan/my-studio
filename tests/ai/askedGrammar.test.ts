import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { describe, expect, it, vi } from "vitest";
import { decorationsAsk } from "@/lib/ai/decorationsAsk";
import { photoAsk } from "@/lib/ai/photoAsk";
import type { ReaderAsk } from "@/types/ai";

vi.mock("server-only", () => ({}));

const PHOTO = { data: "AAAA", mediaType: "image/png" } as const;
/** The JSON schema Claude compiles its answer grammar from, as `readWithClaude` sends it. */
const sentOf = (ask: ReaderAsk) => JSON.stringify((zodOutputFormat(ask.schema) as unknown as { schema: unknown }).schema);
const countOf = (sent: string, word: string) => sent.split(`"${word}"`).length - 1;

/**
 * Claude refuses an answer schema whose compiled grammar is too large (400), and then every photo fails as unreadable: six boxed
 * decorations in the main reading did that (D-82 → D-86). The main ask may not grow past its size on 2026-12-23 without a check
 * against the real API first; raise these numbers only after that check.
 */
const MAIN_ASK_MOST = { characters: 11_346, maxItems: 2, bounds: 2, anyOf: 0 };

describe("what the readers are asked stays small enough for Claude's grammar (D-86)", () => {
  it("the main reading leaves the decorations out and is no bigger than on 2026-12-23", () => {
    const sent = sentOf(photoAsk(PHOTO));
    expect(sent).not.toContain('"decorations"');
    // D-87: the garment type is asked with the extras, never in the core.
    expect(sent).not.toContain('"garmentType"');
    expect(sent.length).toBeLessThanOrEqual(MAIN_ASK_MOST.characters);
    expect(countOf(sent, "maxItems")).toBeLessThanOrEqual(MAIN_ASK_MOST.maxItems);
    expect(countOf(sent, "minimum") + countOf(sent, "maximum")).toBeLessThanOrEqual(MAIN_ASK_MOST.bounds);
    expect(countOf(sent, "anyOf")).toBeLessThanOrEqual(MAIN_ASK_MOST.anyOf);
  });

  it("the decorations request is small, with no list length and no bounds, and takes many decorations", () => {
    const ask = decorationsAsk(PHOTO), sent = sentOf(ask);
    expect(sent.length).toBeLessThan(1_000);
    for (const word of ["maxItems", "minItems", "minimum", "maximum", "anyOf"]) expect(countOf(sent, word), word).toBe(0);
    const many = Array.from({ length: 12 }, (_, at) => ({ kind: "flower", on: "front", box: { left: at * 50, top: 100, right: at * 50 + 40, bottom: 140 } }));
    expect(ask.schema.safeParse({ decorations: many }).success).toBe(true);
  });
});
