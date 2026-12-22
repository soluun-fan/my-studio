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
/**
 * D-87 adds one field on top: the garment in everyday words, one flat enum with no nesting, list or bounds (356 characters). Asked
 * apart from the ceiling above, so nothing else may grow with it. TODO: confirm with one real photo read through Claude.
 */
const GARMENT_TYPE = { property: /"garmentType":\{[^{}]*\},?/, most: 400 };

describe("what the readers are asked stays small enough for Claude's grammar (D-86)", () => {
  it("the main reading leaves the decorations out and is no bigger than on 2026-12-23", () => {
    const whole = sentOf(photoAsk(PHOTO)), typeField = whole.match(GARMENT_TYPE.property)?.[0] ?? "";
    expect(typeField.length).toBeGreaterThan(0);
    expect(typeField.length).toBeLessThanOrEqual(GARMENT_TYPE.most);
    const sent = whole.replace(typeField, "");
    expect(sent).not.toContain('"decorations"');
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
