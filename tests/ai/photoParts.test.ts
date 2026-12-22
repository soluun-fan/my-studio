import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { PHOTO_PARTS } from "@/lib/ai/photoParts";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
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

  it("puts every part and value into the prompt", () => {
    for (const { field, choices } of PHOTO_PARTS) {
      expect(TEE_PHOTO_PROMPT).toContain(`- ${field}:`);
      for (const { value } of choices) expect(TEE_PHOTO_PROMPT).toContain(`"${value}"`);
    }
  });

  it("asks for one garment when several are worn, and never answers \"other\" for that (2026-12-22: a black tee with black trousers was)", () => {
    expect(TEE_PHOTO_PROMPT).toContain('Two garments in the photo are never a reason to answer "other"');
  });
});
