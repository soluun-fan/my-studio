import { describe, expect, it } from "vitest";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { readDetailsParam } from "@/app/(main)/studio/_features/readDetailsParam";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import type { TeePhotoReading } from "@/types/ai";

const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const DEEL: TeePhotoReading = {
  garment: "deel", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeve: seen("long"), bodyLength: seen("regular"),
  lengthClass: seen("long"), fabric: seen("satin"), print: seen("meander"), garmentBox: { left: 250, top: 100, right: 750, bottom: 950 },
  details: ["belt"],
};
const paramsOf = (href: string) => Object.fromEntries(new URL(href, "http://uran.test").searchParams);

describe("photo reading: the deel and details Uran does not draft", () => {
  it("the AI may answer deel and name up to six known details, nothing else", () => {
    expect(teePhotoReadingSchema.safeParse(DEEL).success).toBe(true);
    expect(teePhotoReadingSchema.safeParse({ ...DEEL, details: ["epaulettes"] }).success).toBe(false);
    expect(teePhotoReadingSchema.safeParse({ ...DEEL, details: ["hood", "zip", "pockets", "cuffs", "belt", "pleats", "wrap"] }).success).toBe(false);
  });

  it("a deel opens the deel studio and changes none of the wearer's measurements", () => {
    const spec = readingToSpec(DEEL, DEFAULT_SPEC);
    expect(spec.kind).toBe("deel");
    expect(spec.measurements).toEqual(DEFAULT_SPEC.measurements);
    const params = paramsOf(studioSpecHref(spec, undefined, true, DEEL.details));
    expect(params).toEqual({ garment: "deel", photo: "1", details: "belt" });
  });

  it("other garments' links still read back as the same spec, details alongside", () => {
    const spec = readingToSpec({ ...DEEL, garment: "dress", lengthClass: seen("medium") }, DEFAULT_SPEC);
    const params = paramsOf(studioSpecHref(spec, undefined, true, ["pockets", "zip"]));
    expect(readSpecParams(params)).toEqual(spec);
    expect(readDetailsParam(params.details)).toEqual(["pockets", "zip"]);
  });

  it("a details param with anything unknown, or too many, gives none", () => {
    expect(readDetailsParam("hood,laser")).toEqual([]);
    expect(readDetailsParam("hood,zip,pockets,cuffs,belt,pleats,wrap")).toEqual([]);
    expect(readDetailsParam(undefined)).toEqual([]);
    expect(readDetailsParam("hood,hood")).toEqual(["hood"]);
  });
});
