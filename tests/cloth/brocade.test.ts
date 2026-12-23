import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tintOver } from "@/app/(main)/studio/_features/tintOver";
import { IMAGE_FABRICS } from "@/lib/cloth/imageFabrics";
import { KIND_CLOTH } from "@/lib/cloth/kindCloth";
import { lookForKind } from "@/lib/cloth/lookForKind";
import type { PhotoLook } from "@/types/fabric";

const read: PhotoLook = { fabric: "satin", fabricHex: "#e58eac", print: "dots", printHex: "#c36b84" };

describe("the хантааз brocade (D-99)", () => {
  it("is drawn from its four pictures, one tile 20 × 29 cm of cloth", () => {
    const brocade = IMAGE_FABRICS.brocade;
    expect(brocade).toMatchObject({ widthMm: 200, heightMm: 290 });
    for (const file of ["color.jpg", "normal.jpg", "roughness.jpg", "anisotropy.png"]) expect(existsSync(join("public", brocade?.folder ?? "", file)), file).toBe(true);
  });

  it("is the хантааз's own cloth, plain", () => {
    expect(KIND_CLOTH.vest).toMatchObject({ fabric: "brocade", dye: { print: "plain" } });
  });

  it("a photo read as a vest opens in the brocade, plain, in the photo's colour; any other garment keeps what was read", () => {
    expect(lookForKind("vest", read)).toEqual({ fabric: "brocade", fabricHex: "#e58eac", print: "plain", printHex: null });
    expect(lookForKind("tee", read)).toBe(read);
  });

  it("shows its pictures untinted in their own ground colour, and recoloured toward another", () => {
    const ground = IMAGE_FABRICS.brocade?.groundHex ?? "";
    for (const channel of tintOver(ground, ground)) expect(channel).toBeCloseTo(1, 6);
    const [r, , b] = tintOver("#3050c0", ground);
    expect(b).toBeGreaterThan(r);
  });
});
