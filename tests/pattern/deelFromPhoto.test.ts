import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { figureLadder } from "@/lib/mannequin/figureLadder";
import { deelPhotoLengths } from "@/lib/pattern/deelPhotoLengths";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { photoReview } from "@/lib/photo/photoReview";
import { deelPhotoStart } from "@/app/(main)/studio/_features/deelPhotoStart";
import { readHemParams } from "@/app/(main)/studio/_features/readHemParams";
import { readSleeveParam } from "@/app/(main)/studio/_features/readSleeveParam";
import type { TeePhotoReading } from "@/types/ai";

const ladder = figureLadder(DEFAULT_SPEC.measurements, "female");
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const DEEL: TeePhotoReading = {
  garment: "deel", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeve: seen("long"), bodyLength: seen("regular"),
  lengthClass: seen("long"), fabric: seen("satin"), print: seen("meander"), garmentBox: { left: 250, top: 100, right: 750, bottom: 950 }, details: [],
};
const look = { fabric: "satin" as const, print: "meander" as const, fabricHex: "#8a1c1c", printHex: null };

describe("a deel read from a photo keeps what the photo showed", () => {
  it("measures the length from the nape and the sleeve over the shoulder, past the wrist to the thumb", () => {
    const toKnee = deelPhotoLengths({ rung: "knee", share: 0 }, null, ladder);
    const toFloor = deelPhotoLengths({ rung: "ankle", share: 0, isFloor: true as const }, null, ladder);
    expect(toFloor.length!).toBeGreaterThan(toKnee.length! + 30);
    expect(toKnee.sleeve).toBeUndefined();
    const atWrist = deelPhotoLengths(null, 2, ladder).sleeve!, atElbow = deelPhotoLengths(null, 1, ladder).sleeve!;
    // Over the shoulder (the half shoulder span) and the whole arm: longer than the arm alone, as the deel form measures it.
    expect(atWrist).toBeGreaterThan((ladder.shoulderOut + ladder.arm.upper + ladder.arm.fore) * 100);
    expect(atElbow).toBeLessThan(atWrist);
    expect(deelPhotoLengths(null, null, ladder)).toEqual({});
  });

  it("keeps every length inside the deel form's range", () => {
    const short = deelPhotoLengths({ rung: "hipJoint", share: 0 }, 0, ladder);
    expect(short.length).toBe(90);
    expect(short.sleeve).toBeGreaterThanOrEqual(50);
  });

  it("sends the hem, sleeve end and details through the studio link, and the studio puts them into the deel's form", () => {
    const measures = { hem: { rung: "knee" as const, share: 0.5 }, sleeveAt: 2 };
    const deel = { ...DEFAULT_SPEC, kind: "deel" as const };
    const params = Object.fromEntries(new URL(studioSpecHref(deel, look, true, ["pockets"], measures), "http://uran.test").searchParams);
    expect(params).toMatchObject({ garment: "deel", photo: "1", details: "pockets", hemRung: "knee", hemShare: "0.500", sleeveAt: "2.000" });
    const start = deelPhotoStart(readHemParams(params), readSleeveParam(params));
    expect(start).toEqual(deelPhotoLengths(measures.hem, 2, ladder));
    expect(deelPhotoStart(null, null)).toEqual({});
  });

  it("reviews the deel's lengths and cloth, not a fit or neckline it does not have", () => {
    const fields = photoReview(DEEL, "deel", null).items.map(({ field }) => field);
    expect(fields).not.toContain("fit");
    expect(fields).not.toContain("neckline");
    expect(fields).toEqual(expect.arrayContaining(["sleeve", "length", "fabric", "print"]));
  });
});
