import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { DEEL_DRAPE_FABRICS } from "@/lib/deel/deelDrapeFabrics";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import { photoReview } from "@/lib/photo/photoReview";
import type { TeePhotoReading } from "@/types/ai";

// Photo plan P1: the green deel with a belt (the owner's screenshot) opens as a deel with its collar, wrapped front and sash.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const GREEN_DEEL: TeePhotoReading = {
  garment: "deel", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("long"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("long"),
  fabric: seen("poplin"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"), clothWeight: seen("medium"), clothDrape: seen("stiff"),
  clothSheen: seen("matt"), clothStretch: seen("none"), clothSurface: seen("smooth"), print: seen("plain"),
  garmentBox: { left: 250, top: 100, right: 750, bottom: 980 }, details: ["belt", "collar", "wrap"],
};

describe("a deel read from a photo", () => {
  it("is a reading the schema takes", () => {
    expect(teePhotoReadingSchema.safeParse(GREEN_DEEL).success).toBe(true);
  });

  it("opens as a long-sleeved deel at the named length, with its sash when a belt is seen", () => {
    const spec = readingToSpec(GREEN_DEEL, DEFAULT_SPEC);
    expect(spec.kind).toBe("deel");
    expect(spec.style.hasSash).toBe(true);
    expect(spec.measurements).toMatchObject({ length: 140, sleeve: 76, chest: DEFAULT_SPEC.measurements.chest });
    expect(specSchema.safeParse(spec).success).toBe(true);
    expect(readingToSpec({ ...GREEN_DEEL, details: ["collar"] }, { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, hasSash: true } }).style.hasSash).toBeUndefined();
  });

  it("drafts its body quarter, stand collar and sash in 2D", () => {
    const pattern = draftPattern(readingToSpec(GREEN_DEEL, DEFAULT_SPEC));
    expect(pattern.pieces.map(({ id }) => id)).toEqual(["deelBody", "deelCollar", "deelInnerEnger", "deelCollarEdging", "deelOpeningEdging", "deelHemEdging", "deelSleeveEdging", "deelOpeningFacing", "deelHemFacing", "deelInnerHemFacing", "deelSleeveFacing", "deelButtonStrip", "deelLoopStrip", "sash"]);
    const body = pattern.pieces[0];
    // Centre and shoulder are folds; the body is about the deel's length long (cm) from the neck.
    expect(body.outline.filter(({ onFold }) => onFold).length).toBeGreaterThanOrEqual(2);
    expect(body.bounds.maxY - body.bounds.minY).toBeGreaterThan(130);
  });

  it("says nothing of its collar, wrapped front or belt as left out, but still names what is", () => {
    expect(undraftedDetailsOf("deel", ["belt", "collar", "wrap", "hood"])).toEqual(["hood"]);
  });

  it("travels in the studio link with its sleeve and sash", () => {
    const spec = readingToSpec(GREEN_DEEL, DEFAULT_SPEC);
    const href = studioSpecHref(spec);
    const back = readSpecParams(Object.fromEntries(new URL(href, "http://x").searchParams));
    expect(back).toMatchObject({ kind: "deel", style: { hasSash: true }, measurements: { sleeve: 76, length: 140 } });
  });

  it("is picked in the studio with a deel's length and sleeve, and leaves them for a tee's", () => {
    const deel = applyGarmentKind(DEFAULT_SPEC, "deel");
    expect(deel.measurements).toMatchObject({ length: 120, sleeve: 76 });
    expect(specSchema.safeParse(deel).success).toBe(true);
    expect(specSchema.safeParse(applyGarmentKind({ ...deel, measurements: { ...deel.measurements, sleeve: 76 } }, "tee")).success).toBe(true);
  });
});

describe("belt width from the photo (D-70)", () => {
  const read = (width: "narrow" | "medium" | "wide") => readingToSpec({ ...GREEN_DEEL, details: ["belt"], beltWidth: seen(width) }, DEFAULT_SPEC);

  it("cuts a wide belt wide, folded double, and carries it in the studio link", () => {
    const wide = read("wide"), sash = draftPattern(wide).pieces.find(({ id }) => id === "sash")!;
    expect(sash.dimensions.find(({ kind }) => kind === "bandWidth")!.value).toBe(28);
    expect(readSpecParams(Object.fromEntries(new URL(studioSpecHref(wide), "http://x").searchParams))?.style).toMatchObject({ hasSash: true, sashWidth: "wide" });
  });

  it("asks about the belt of a deel when none was seen, and lists the one it saw", () => {
    const belt = (details: TeePhotoReading["details"]) => photoReview({ ...GREEN_DEEL, details }, "deel", null).items.find(({ field }) => field === "belt");
    expect(belt([])).toEqual({ field: "belt", confidence: "low", note: "guessed" });
    expect(belt(["belt"])?.confidence).toBe("high");
  });

  it("always asks how wide a broad belt is", () => {
    const items = photoReview({ ...GREEN_DEEL, beltWidth: seen("wide") }, "deel", null).items;
    expect(items.find(({ field }) => field === "belt")).toEqual({ field: "belt", confidence: "low", note: "estimated" });
  });

  it("is opened in a cloth a deel drapes in, whatever the cloth looked like", () => {
    const twill = { ...GREEN_DEEL, fabric: seen("silk" as const), clothDrape: seen("soft" as const), clothSheen: seen("soft" as const), clothSurface: seen("twill" as const) };
    expect(DEEL_DRAPE_FABRICS).toContain(readingToLook(twill, null).fabric);
    expect(readingToLook({ ...twill, garment: "dress" }, null).fabric).toBe("suiting");
  });
});
