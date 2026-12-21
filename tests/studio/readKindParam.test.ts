import { describe, expect, it } from "vitest";
import { readKindParam } from "@/app/(main)/studio/_features/readKindParam";
import { GARMENT_KINDS } from "@/lib/constants";

// Terminal C's live-site check (D-62): a link with only `?garment=dress` opened a tee.
describe("a ?garment=<kind> link", () => {
  it.each(GARMENT_KINDS)("opens a %s", (kind) => {
    expect(readKindParam({ garment: kind })?.kind ?? "tee").toBe(kind);
  });

  it.each([{}, { garment: "coat" }, { garment: ["dress", "skirt"] }, { model: "relaxed-crew-tee" }])("keeps today's behaviour for %o", (params) => {
    expect(readKindParam(params)).toBeUndefined();
  });
});
