import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { colourRegionsOf } from "@/lib/colourParts/colourRegionsOf";
import { cutPieceOf } from "@/lib/colourParts/cutPieceOf";
import { partDyesOf } from "@/lib/colourParts/partDyesOf";
import { regionOfPiece } from "@/lib/colourParts/regionOfPiece";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import { deelTrimsOf } from "@/app/(main)/studio/_features/deelTrimsOf";
import { stillLeftOut } from "@/app/(main)/studio/_features/stillLeftOut";
import { withDeelTrim } from "@/app/(main)/studio/_features/withDeelTrim";

const deel = applyGarmentKind(DEFAULT_SPEC, "deel");
const ids = (spec = deel) => draftPattern(spec).pieces.map(({ id }) => id);

describe("part colours reach the 3D garment", () => {
  it("gives a deel's back, fronts and sleeves the colour set on its cut-in-one body", () => {
    const body = { hex: "#aa2233", print: "plain" as const };
    const parts = partDyesOf({ deelBody: body, deelCollar: { hex: "#112233" } });
    for (const part of ["deelBack", "deelOuterFront", "deelInnerFront", "deelSleeve"] as const) expect(parts?.[part]).toEqual(body);
    expect(parts?.deelCollar).toEqual({ hex: "#112233" });
  });
  it("keeps a part's own colour over its body's, and the plan itself when nothing is borrowed", () => {
    expect(partDyesOf({ deelBody: { hex: "#aa2233" }, deelBack: { hex: "#000000" } })?.deelBack).toEqual({ hex: "#000000" });
    const plain = { sash: { hex: "#ffffff" } };
    expect(partDyesOf(plain)).toBe(plain);
    expect(partDyesOf(undefined)).toBeUndefined();
  });
  it("colours a part picked in 3D as the pattern piece it is cut from", () => {
    const drafted = new Set(ids());
    expect(cutPieceOf("deelOuterFront", drafted)).toBe("deelBody");
    expect(cutPieceOf("deelCollar", drafted)).toBe("deelCollar");
    expect(cutPieceOf("sleeve", new Set(ids(DEFAULT_SPEC)))).toBe("sleeve");
  });
});

describe("Parts & colours rows", () => {
  it("lists a deel's body, collar, cuffs, edging, sash and knots, its sleeves in the body row", () => {
    const rows = colourRegionsOf(ids({ ...deel, style: { ...deel.style, sash: "medium" } as typeof deel.style }));
    const regions = rows.map(({ region }) => region);
    expect(regions).toEqual(expect.arrayContaining(["body", "collar", "cuffs", "edging", "knots"]));
    expect(regions).not.toContain("sleeves");
    const body = rows.find(({ region }) => region === "body");
    expect(body?.cut).toEqual(["deelBody", "deelInnerEnger"]);
    expect(body?.shown).toEqual(expect.arrayContaining(["deelBack", "deelOuterFront", "deelInnerFront", "deelSleeve"]));
    expect(regionOfPiece(rows, "deelInnerFront")?.region).toBe("body");
    expect(rows.find(({ region }) => region === "edging")?.cut).toHaveLength(4);
  });
  it("lists a tee's body and sleeves, and no knots", () => {
    const regions = colourRegionsOf(ids(DEFAULT_SPEC)).map(({ region }) => region);
    expect(regions.slice(0, 1)).toEqual(["body"]);
    expect(regions).toContain("sleeves");
    expect(regions).not.toContain("knots");
  });
});

describe("deel trims on the Style step", () => {
  it("cuts the edging and cuff in a contrast colour and takes them back, in one change each", () => {
    const edged = withDeelTrim(deel, { edging: "contrast" }, "#f2f1ec");
    expect(edged.prints?.pieces?.deelOpeningEdging?.hex).toBe("#283552");
    expect(deelTrimsOf(edged).edging).toBe("contrast");
    expect(deelTrimsOf(withDeelTrim(edged, { edging: "none" }, "#f2f1ec")).edging).toBe("none");
    const cuffed = withDeelTrim(deel, { cuff: "contrast" }, "#283552");
    expect(cuffed.prints?.pieces?.deelSleeveFacing?.hex).toBe("#f2f1ec");
    const pointed = withDeelTrim(cuffed, { cuff: "pointed" }, "#283552");
    expect(pointed.style.deelCuff).toBe("pointed");
    expect(deelTrimsOf(withDeelTrim(pointed, { cuff: "plain" }, "#283552"))).toMatchObject({ cuff: "plain" });
  });
  it("drafts the knot buttons or leaves them out", () => {
    const none = withDeelTrim(deel, { knots: "none" }, "#ffffff");
    expect(none.style.deelButtons).toBe("none");
    expect(ids(none)).not.toContain("deelButtonStrip");
    expect(withDeelTrim(none, { knots: "knots" }, "#ffffff").style.deelButtons).toBeUndefined();
  });
});

describe("the photo card's can't-make list", () => {
  it("no longer names a deel's belt, buttons, binding or knots, nor a dress's belt", () => {
    expect(undraftedDetailsOf("deel", ["belt", "buttons", "pockets"])).toEqual(["pockets"]);
    expect(undraftedDetailsOf("dress", ["belt", "sleeveless"])).toEqual([]);
    expect(stillLeftOut("deel", ["buttons"], ["binding", "knot_buttons", "bow"])).toEqual({ details: [], leftOut: ["bow"] });
    expect(stillLeftOut("tee", ["sleeveless"], ["binding"])).toEqual({ details: ["sleeveless"], leftOut: ["binding"] });
  });
});
