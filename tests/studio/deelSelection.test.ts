import { describe, expect, it } from "vitest";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { isShownSelected } from "@/lib/colourParts/isShownSelected";
import { paperPiecesOf } from "@/lib/colourParts/paperPiecesOf";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { ClothPieceId } from "@/types/freePiece";

// D-80, D-97: a 3D part tapped lights the paper pieces it is cut from, and a paper piece tapped lights its 3D parts.
const drafted = new Set<ClothPieceId>(draftPattern(applyGarmentKind(DEFAULT_SPEC, "deel")).pieces.map(({ id }) => id));
const PARTS: ClothPieceId[] = ["deelBack", "deelOuterFront", "deelInnerFront", "deelSleeve", "deelCollar"];

describe("the deel's 3D parts and paper pieces select each other", () => {
  it("shows the body quarter for the back, both fronts and the sleeves, the collar for the collar", () => {
    expect([...paperPiecesOf(["deelBack"], drafted)]).toEqual(["deelBody"]);
    expect([...paperPiecesOf(["deelOuterFront"], drafted)]).toEqual(["deelBody"]);
    expect([...paperPiecesOf(["deelSleeve"], drafted)]).toEqual(["deelBody"]);
    expect([...paperPiecesOf(["deelInnerFront"], drafted)]).toEqual(["deelBody", "deelInnerEnger"]);
    expect([...paperPiecesOf(["deelCollar"], drafted)]).toEqual(["deelCollar"]);
  });

  it("lights every part cut from the quarter when it is picked on paper, the inner front for the inner энгэр", () => {
    expect(PARTS.filter((part) => isShownSelected(part, ["deelBody"]))).toEqual(["deelBack", "deelOuterFront", "deelInnerFront", "deelSleeve"]);
    expect(PARTS.filter((part) => isShownSelected(part, ["deelInnerEnger"]))).toEqual(["deelInnerFront"]);
    expect(PARTS.filter((part) => isShownSelected(part, ["deelCollar"]))).toEqual(["deelCollar"]);
  });

  it("leaves a tee's pieces to themselves", () => {
    expect([...paperPiecesOf(["sleeve"], new Set<ClothPieceId>(["front", "back", "sleeve"]))]).toEqual(["sleeve"]);
    expect(isShownSelected("front", ["back"])).toBe(false);
  });
});
