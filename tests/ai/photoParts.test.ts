import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { PHOTO_PARTS } from "@/lib/ai/photoParts";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { EXTRA_READING_FIELDS } from "@/lib/ai/extraReadingFields";
import { EXTRAS_PHOTO_PROMPT } from "@/lib/ai/extrasPhotoPrompt";
import { TEE_PHOTO_PROMPT } from "@/lib/ai/teePhotoPrompt";

vi.mock("server-only", () => ({}));

/** The values the schema allows for a field (a plain enum, or a reading field's `value`). */
function schemaValues(field: string): string[] {
  const json = z.toJSONSchema(teePhotoReadingSchema) as { properties: Record<string, { enum?: string[]; properties?: { value?: { enum?: string[] } } }> };
  const property = json.properties[field];
  return property.enum ?? property.properties?.value?.enum ?? [];
}

describe("photo part catalogue (plan E2)", () => {
  it("lists exactly the values the reading schema allows, for every part", () => {
    for (const { field, choices } of PHOTO_PARTS) expect(choices.map(({ value }) => value).sort(), field).toEqual(schemaValues(field).sort());
  });

  it("puts every part and value into one prompt: the core reading's, or the extras' for an extra field (D-87)", () => {
    for (const { field, choices } of PHOTO_PARTS) {
      const isExtra = (EXTRA_READING_FIELDS as readonly string[]).includes(field);
      const [asked, other] = isExtra ? [EXTRAS_PHOTO_PROMPT, TEE_PHOTO_PROMPT] : [TEE_PHOTO_PROMPT, EXTRAS_PHOTO_PROMPT];
      expect(asked, field).toContain(`- ${field}:`);
      expect(other, field).not.toContain(`- ${field}:`);
      for (const { value } of choices) expect(asked).toContain(`"${value}"`);
    }
  });

  it("every extra field has a default, so a failed extras request leaves the reading whole (D-87)", () => {
    const shape = teePhotoReadingSchema.shape;
    for (const field of EXTRA_READING_FIELDS) expect(shape[field].safeParse(undefined).success, field).toBe(true);
  });

  it("asks for one garment when several are worn, and never answers \"other\" for that (2026-12-22: a black tee with black trousers was)", () => {
    expect(TEE_PHOTO_PROMPT).toContain('Two garments in the photo are never a reason to answer "other"');
  });
});
