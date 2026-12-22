import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { describe, expect, it, vi } from "vitest";
import { decorationsAsk } from "@/lib/ai/decorationsAsk";
import { EXTRA_READING_FIELDS } from "@/lib/ai/extraReadingFields";
import { extrasAsk } from "@/lib/ai/extrasAsk";
import { garmentTypeAsk } from "@/lib/ai/garmentTypeAsk";
import { photoAsk } from "@/lib/ai/photoAsk";
import type { ReaderAsk } from "@/types/ai";

vi.mock("server-only", () => ({}));

const PHOTO = { data: "AAAA", mediaType: "image/png" } as const;
/** The JSON schema Claude compiles its answer grammar from, as `readWithClaude` sends it. */
const sentOf = (ask: ReaderAsk) => JSON.stringify((zodOutputFormat(ask.schema) as unknown as { schema: unknown }).schema);
const countOf = (sent: string, word: string) => sent.split(`"${word}"`).length - 1;

/**
 * Claude refuses an answer schema whose compiled grammar is too large (400 "The compiled grammar is too large"), and then the photo
 * falls through to the next reader or fails. Live on 2026-12-23 the whole reading in one answer (11,346 characters as sent) was
 * refused on every call, even without the decorations (D-86). Split in three (D-87), each ask stays under half of that, with no
 * list lengths, bounds or `anyOf` (each multiplies the grammar). Raise these only after a check against the real API.
 */
const MOST_CHARACTERS = 5_500;

describe("what the readers are asked stays small enough for Claude's grammar (D-86, D-87)", () => {
  it.each([["core reading", photoAsk(PHOTO)], ["extras", extrasAsk(PHOTO)], ["decorations", decorationsAsk(PHOTO)], ["garment type", garmentTypeAsk(PHOTO)]])("the %s ask stays small", (_, ask) => {
    const sent = sentOf(ask);
    expect(sent.length).toBeLessThanOrEqual(MOST_CHARACTERS);
    for (const word of ["maxItems", "minItems", "minimum", "maximum", "anyOf"]) expect(countOf(sent, word), word).toBe(0);
  });

  it("the core reading asks neither the extras nor the decorations; the extras ask exactly its fields", () => {
    const core = sentOf(photoAsk(PHOTO));
    for (const field of [...EXTRA_READING_FIELDS, "decorations", "garmentType"]) expect(core, field).not.toContain(`"${field}":`);
    const extras = (zodOutputFormat(extrasAsk(PHOTO).schema) as unknown as { schema: { properties: object } }).schema.properties;
    expect(Object.keys(extras).sort()).toEqual([...EXTRA_READING_FIELDS].sort());
  });

  it("the garment type (D-88) is its own one-enum ask, and the extras do not carry it", () => {
    expect(sentOf(garmentTypeAsk(PHOTO)).length).toBeLessThan(1_000);
    expect(sentOf(extrasAsk(PHOTO))).not.toContain('"garmentType":');
  });

  it("the decorations request is small and takes many decorations", () => {
    const ask = decorationsAsk(PHOTO);
    expect(sentOf(ask).length).toBeLessThan(1_000);
    const many = Array.from({ length: 12 }, (_, at) => ({ kind: "flower", on: "front", box: { left: at * 50, top: 100, right: at * 50 + 40, bottom: 140 } }));
    expect(ask.schema.safeParse({ decorations: many }).success).toBe(true);
  });
});
