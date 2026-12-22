import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { measuredSpec } from "@/app/(main)/studio/_features/measuredSpec";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { ADDED_PART_VALUES } from "@/lib/ai/addedPartValues";
import { addedPartsReadingSchema } from "@/lib/ai/schema/addedPartsReadingSchema";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { EXTRAS_PHOTO_PROMPT } from "@/lib/ai/extrasPhotoPrompt";
import { withReadableParts } from "@/lib/ai/withReadableParts";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { detailsOfParts } from "@/lib/parts/detailsOfParts";
import { withReadParts } from "@/lib/parts/withReadParts";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

vi.mock("server-only", () => ({}));

type Read = NonNullable<TeePhotoReading["parts"]>[number];
const read = (name: Read["name"], on: Read["on"], change: Partial<Read> = {}): Read => ({ name, on, depth: "medium", gather: "none", flare: "none", tiers: "one", ...change });
const garment = (kind: GarmentKind, length: number): GarmentSpec => ({ ...DEFAULT_SPEC, kind, measurements: { ...DEFAULT_SPEC.measurements, length } });
const paramsOf = (href: string) => Object.fromEntries(new URLSearchParams(href.split("?")[1]));

describe("parts read from a photo", () => {
  it("are words from a closed list, never a number", () => {
    expect(addedPartsReadingSchema.safeParse([read("ruffle", "hem")]).success).toBe(true);
    expect(addedPartsReadingSchema.safeParse([{ ...read("ruffle", "hem"), depth: 12 }]).success).toBe(false);
    expect(addedPartsReadingSchema.safeParse(Array(5).fill(read("band", "hem"))).success).toBe(false);
    const json = JSON.stringify((z.toJSONSchema(teePhotoReadingSchema) as { properties: Record<string, unknown> }).properties.parts);
    expect(json).not.toMatch(/"type":"(number|integer)"/);
    for (const values of Object.values(ADDED_PART_VALUES)) for (const value of values) expect(EXTRAS_PHOTO_PROMPT).toContain(`"${value}"`);
  });

  it("an odd part is dropped, not the whole reading", () => {
    expect(withReadableParts({ garment: "tee", parts: [read("ruffle", "hem"), { name: "wings" }, null] })).toEqual({ garment: "tee", parts: [read("ruffle", "hem")] });
    expect(withReadableParts({ garment: "tee", parts: "none" })).toEqual({ garment: "tee", parts: undefined });
    expect(withReadableParts("no")).toBe("no");
  });

  it("become parts of a garment: tiers hang one from the other, sizes from our own table", () => {
    const spec = withReadParts(garment("skirt", 60), { parts: [read("tier", "hem", { gather: "some", tiers: "two" })] });
    expect(spec.addedParts).toMatchObject([{ id: "part-1", on: "hem", depth: 13, gather: 1.4, source: "photo" }, { id: "part-2", on: "part-1", depth: 13, gather: 1.4 }]);
    // The whole skirt stays as long as the photo showed it.
    expect(spec.measurements.length).toBe(60 - 26);
    expect(addedPartsSchema.safeParse(spec.addedParts).success).toBe(true);
  });

  it("a ruffle or flounce read without fullness still gets some; a tee's peplum hangs from its hem; what has no edge is left out", () => {
    const tee = withReadParts(DEFAULT_SPEC, { parts: [read("peplum", "waist"), read("ruffle", "neckline"), read("patch", "front"), read("patch", "hem"), read("band", "front")] });
    expect(tee.addedParts?.map(({ on }) => on)).toEqual(["hem", "neckline", "front"]);
    expect(tee.addedParts?.[0]).toMatchObject({ flare: 1.4, gather: 1 });
    // "Some" fullness (1.4), held to what a neckline takes (D-59 limits per edge).
    expect(tee.addedParts?.[1]).toMatchObject({ gather: Math.min(1.4, ADDED_PART_LIMITS.on.neckline.gather.max) });
    expect(tee.addedParts?.[1]?.kind === "edge" && tee.addedParts[1].gather).toBeGreaterThan(1);
    const pants = withReadParts(garment("pants", 95), { parts: [read("ruffle", "neckline"), read("bell_cuff", "sleeve_hem")] });
    expect(pants).toEqual(garment("pants", 95));
  });

  it("a part that is generated leaves the list of details not drafted", () => {
    const spec = withReadParts(garment("dress", 95), { parts: [read("ruffle", "hem", { gather: "full" })] });
    expect(undraftedDetailsOf("dress", ["ruffles", "hood"], detailsOfParts(spec.addedParts))).toEqual(["hood"]);
    expect(undraftedDetailsOf("dress", ["ruffles", "hood"])).toEqual(["ruffles", "hood"]);
  });

  it("travel through the studio link, checked on the way in", () => {
    const spec = withReadParts(garment("dress", 95), { parts: [read("peplum", "waist", { flare: "full" }), read("ruffle", "hem", { gather: "some", tiers: "three" }), read("patch", "back", { depth: "narrow" })] });
    const params = paramsOf(studioSpecHref(spec));
    expect(readSpecParams(params)).toEqual({ ...spec, style: { ...DEFAULT_SPEC.style } });
    expect(readSpecParams({ ...params, parts: "[{\"id\":\"part-1\",\"depth\":900}]" })?.addedParts).toBeUndefined();
    expect(readSpecParams({ ...params, parts: "not json" })?.kind).toBe("dress");
    expect(paramsOf(studioSpecHref(DEFAULT_SPEC)).parts).toBeUndefined();
  });

  it("a hem measured on the photo is the ruffle's, not the garment's", () => {
    const spec = withReadParts(garment("dress", 95), { parts: [read("ruffle", "hem", { gather: "full" })] });
    const at = { rung: "knee", share: 0.2 } as const, plain = measuredSpec(garment("dress", 95), at, null);
    expect(plain.measurements.length - measuredSpec(spec, at, null).measurements.length).toBeCloseTo(13, 6);
    const tiered = withReadParts(garment("skirt", 40), { parts: [read("tier", "hem", { depth: "deep", tiers: "four" })] });
    expect(tiered.addedParts!.reduce((sum, part) => sum + (part.kind === "edge" ? part.depth : 0), 0)).toBeLessThan(40 * 0.62);
  });
});

describe("sewing steps for generated parts", () => {
  it.each([["en", en], ["mn", mn]] as const)("%s: each drafted part has a step, a hem's in place of the hem, nothing left unfilled", (_, text) => {
    for (const kind of ["tee", "dress", "skirt", "pants"] as const) {
      const plain = garment(kind, kind === "tee" ? 62 : 90);
      const spec = withReadParts(plain, { parts: [read("ruffle", "hem", { gather: "full", tiers: "two" }), read(kind === "tee" ? "bell_cuff" : "peplum", kind === "tee" ? "sleeve_hem" : "waist"), read("patch", "front")] });
      const drafted = draftPattern(spec).pieces.filter(({ id }) => id.startsWith("part-")).length;
      const steps = buildSewingSteps(spec, text, "halfFold"), before = buildSewingSteps(plain, text, "halfFold");
      expect(steps.filter(({ title }) => title.startsWith(text.parts.title.split("{")[0]))).toHaveLength(drafted);
      if (kind !== "pants") expect(steps.at(-1)!.title).not.toBe(before.at(-1)!.title);
      expect(JSON.stringify(steps)).not.toMatch(/\{\w+\}/);
    }
    const cuffed = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, hasCuffs: true }, addedParts: [{ id: "part-1" as const, kind: "edge" as const, source: "user" as const, on: "sleeveHem" as const, depth: 8, gather: 1.6, flare: 1 }] };
    expect(buildSewingSteps(cuffed, text, "halfFold")).toHaveLength(buildSewingSteps({ ...cuffed, addedParts: undefined }, text, "halfFold").length + 1);
  });
});
