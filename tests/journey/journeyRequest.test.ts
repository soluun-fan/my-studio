import { describe, expect, it } from "vitest";
import { journeyRequestSchema } from "@/lib/journey/journeyRequestSchema";

const runId = crypto.randomUUID();
const accepts = (body: unknown) => journeyRequestSchema.safeParse(body).success;

describe("what a browser may report", () => {
  it("takes visits and its own photo steps", () => {
    expect(accepts({ name: "visit" })).toBe(true);
    expect(accepts({ name: "image_uploaded", runId })).toBe(true);
    expect(accepts({ name: "generation_failed", runId, detail: "drape" })).toBe(true);
  });

  it("refuses the steps only the server knows, and anything without a run", () => {
    expect(accepts({ name: "generation_started", runId })).toBe(false);
    expect(accepts({ name: "photo_read", runId })).toBe(false);
    expect(accepts({ name: "signed_in" })).toBe(false);
    expect(accepts({ name: "pattern_generated" })).toBe(false);
    expect(accepts({ name: "image_uploaded", runId: "1" })).toBe(false);
  });
});
