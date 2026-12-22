import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { askChunks } from "@/lib/ai/askChunks";
import { decorationsAsk } from "@/lib/ai/decorationsAsk";
import { EXTRA_READING_FIELDS } from "@/lib/ai/extraReadingFields";
import { extrasAsk } from "@/lib/ai/extrasAsk";
import { photoAsk } from "@/lib/ai/photoAsk";
import type { ReaderAsk } from "@/types/ai";

vi.mock("server-only", () => ({}));

const PHOTO = { data: "AAAA", mediaType: "image/png" } as const;
/** The JSON schema Claude compiles its answer grammar from, as `readWithClaude` sends it. */
const sentOf = (ask: ReaderAsk) => (zodOutputFormat(ask.schema) as unknown as { schema: { properties: Record<string, unknown> } }).schema;
const countOf = (sent: string, word: string) => sent.split(`"${word}"`).length - 1;
const fieldsOf = (ask: ReaderAsk) => Object.keys(sentOf(ask).properties);

/**
 * Claude refuses an answer schema whose compiled grammar is too large (400 "The compiled grammar is too large"). Live on
 * 2026-12-23: the whole reading in one ask (37 fields, 11,346 characters) refused; the core (19 fields, 5,210) and the extras
 * (18 fields, 5,369) refused; 9, 10 and 13 reading fields taken; the decorations ask taken. So each ask goes in chunks of at most
 * 10 top-level fields (D-88) with no list lengths, bounds or `anyOf` (each multiplies the grammar). Raise these only after a check
 * against the real API.
 */
const MOST_FIELDS = 10, MOST_CHARACTERS = 3_500;
const ASKS = { core: askChunks(photoAsk(PHOTO)), extras: askChunks(extrasAsk(PHOTO)), decorations: askChunks(decorationsAsk(PHOTO)) };

describe("what the readers are asked stays small enough for Claude's grammar (D-86–D-88)", () => {
  it("every chunk asks at most ten fields, under 3,500 characters, with nothing that multiplies the grammar", () => {
    expect(AI_SETTINGS.readerChunkFields).toBeLessThanOrEqual(MOST_FIELDS);
    for (const [name, chunks] of Object.entries(ASKS)) for (const chunk of chunks) {
      const sent = JSON.stringify(sentOf(chunk));
      expect(fieldsOf(chunk).length, name).toBeLessThanOrEqual(MOST_FIELDS);
      expect(sent.length, name).toBeLessThanOrEqual(MOST_CHARACTERS);
      for (const word of ["maxItems", "minItems", "minimum", "maximum", "anyOf"]) expect(countOf(sent, word), `${name} ${word}`).toBe(0);
    }
  });

  it("the chunks together ask each field once: the core neither the extras nor the decorations, the extras exactly theirs", () => {
    const core = ASKS.core.flatMap(fieldsOf), extras = ASKS.extras.flatMap(fieldsOf);
    expect(new Set(core).size).toBe(core.length);
    for (const field of [...EXTRA_READING_FIELDS, "decorations"]) expect(core, field).not.toContain(field);
    expect(extras.sort()).toEqual([...EXTRA_READING_FIELDS].sort());
    expect(ASKS.decorations.flatMap(fieldsOf)).toEqual(["decorations"]);
  });

  it("a chunk asks a field without its default, so a reader that leaves it out passes to the next", () => {
    const [chunk] = askChunks({ system: "", text: "", schema: z.object({ kept: z.enum(["a", "b"]).catch("a"), other: z.string() }) }, 1);
    expect(chunk.schema.safeParse({}).success).toBe(false);
    expect(chunk.schema.safeParse({ kept: "b" }).success).toBe(true);
  });

  it("the decorations request takes many decorations", () => {
    const many = Array.from({ length: 12 }, (_, at) => ({ kind: "flower", on: "front", box: { left: at * 50, top: 100, right: at * 50 + 40, bottom: 140 } }));
    expect(decorationsAsk(PHOTO).schema.safeParse({ decorations: many }).success).toBe(true);
  });
});
