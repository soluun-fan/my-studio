import { describe, expect, it } from "vitest";
import { seamNameOf } from "@/lib/sewing/seamNameOf";

describe("seam names for the seam list (C4/C5)", () => {
  it.each([
    ["front.shoulderLeft~back.shoulderLeft", "shoulder", "left", null, null],
    ["front.sideRight~back.sideRight", "side", "right", null, null],
    ["back.armholeLowRight~sleeveRight.capBackLow", "armhole", "right", null, null],
    ["sleeveLeft.underarmFront~sleeveLeft.underarmBack", "underarm", "left", null, null],
    ["neckband.part2~front.neckRight", "neckband", "right", null, null],
    ["neckband.start~neckband.end", "bandJoin", null, null, "neckband"],
    ["armholeBandLeft.part1~back.armholeTopLeft", "armholeBand", "left", null, null],
    ["armholeBandRight.start~armholeBandRight.end", "bandJoin", "right", null, "armholeBand"],
    ["waistband.part0~skirtBack.topLeft", "waistband", "left", null, null],
    ["skirtFront.sideLeft~skirtBack.sideLeft", "side", "left", null, null],
    ["pantsFrontLeft.inseam~pantsBackLeft.inseam", "inseam", "left", null, null],
    ["pantsFrontLeft.side~pantsBackLeft.side", "side", "left", null, null],
    ["pantsBackLeft.crotch~pantsBackRight.crotch", "crotch", null, "back", null],
    ["free-1.s0~free-2.s3", "other", null, null, null],
  ])("%s", (id, name, side, part, band) => {
    expect(seamNameOf(id)).toEqual({ name, place: { side, part, band } });
  });
});

describe("seam list rows (C4)", () => {
  const row = (id: string, a: number, b: number, off = 0) => ({ id, a, b, difference: a - b, intended: 0, kind: "matched" as const, off });
  it("parts of one seam make one row; lengths add up and the worst part's off shows", async () => {
    const { seamGroups } = await import("@/lib/sewing/seamGroups");
    const groups = seamGroups([
      row("front.shoulderLeft~back.shoulderLeft", 13, 13),
      row("front.armholeTopRight~sleeveRight.capFrontTop", 10, 10.2, 0.1),
      row("back.armholeTopRight~sleeveRight.capBackTop", 11, 11.5, -0.4),
      row("free-1.s0~free-2.s3", 20, 20),
    ]);
    expect(groups.map((group) => group.name)).toEqual(["shoulder", "armhole", "other"]);
    expect(groups[1]).toMatchObject({ ids: ["front.armholeTopRight~sleeveRight.capFrontTop", "back.armholeTopRight~sleeveRight.capBackTop"], off: -0.4 });
    expect(groups[1].a).toBeCloseTo(21, 9);
    expect(groups[1].b).toBeCloseTo(21.7, 9);
  });
});
