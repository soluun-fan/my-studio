import { Texture } from "three";
import { describe, expect, it } from "vitest";
import { fabricLookOf } from "@/app/(main)/studio/_features/fabricLookOf";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricId, FabricTextures } from "@/types/fabric";

/** A fabric's textures, or the rib bands' (null: no fabric of the library). */
const texturesOf = (fabric: FabricId | null): FabricTextures => ({
  weave: fabric ? FABRIC_PRESETS[fabric].weave : "rib", hex: "#ffffff", fabric, color: new Texture(), height: new Texture(), roughness: new Texture(),
});

// The fabric's look in the Property Editor: render only (2026-12-15).
describe("a fabric's look set by hand", () => {
  it("without changes, each fabric looks as its preset", () => {
    const { fabric, textureScale } = fabricLookOf(texturesOf("linen"));
    expect(fabric).toEqual(FABRIC_PRESETS.linen);
    expect(textureScale).toBe(1);
  });

  it("relief scales the preset's bump; sheen, roughness and scale take the value set", () => {
    const { fabric, textureScale } = fabricLookOf(texturesOf("denim"), { denim: { relief: 2, sheen: 0.1, roughness: 0.5, scale: 1.5 } });
    expect(fabric.bump).toBeCloseTo(FABRIC_PRESETS.denim.bump * 2, 12);
    expect(fabric).toMatchObject({ sheen: 0.1, roughness: 0.5 });
    expect(textureScale).toBe(1.5);
  });

  it("never changes how the cloth hangs", () => {
    const { fabric } = fabricLookOf(texturesOf("satin"), { satin: { relief: 3, sheen: 1, roughness: 1, scale: 3 } });
    const physics = ["gsm", "bendingLengthCm", "weftStiffness", "warpStiffness", "shearStiffness", "weftLimit", "warpLimit", "damping"] as const;
    for (const key of physics) expect(fabric[key]).toBe(FABRIC_PRESETS.satin[key]);
  });

  it("belongs to its own fabric: another fabric's look and the rib bands are untouched", () => {
    expect(fabricLookOf(texturesOf("silk"), { satin: { sheen: 0 } }).fabric).toEqual(FABRIC_PRESETS.silk);
    expect(fabricLookOf(texturesOf(null), { jersey: { scale: 2 } }).textureScale).toBe(1);
  });

  it("is told apart from another fabric woven the same way (heavy and light denim are both twill)", () => {
    expect(fabricLookOf(texturesOf("denimHeavy"), { denim: { sheen: 0 } }).fabric).toEqual(FABRIC_PRESETS.denimHeavy);
    expect(fabricLookOf(texturesOf("denim"), { denimHeavy: { sheen: 0 } }).fabric).toEqual(FABRIC_PRESETS.denim);
  });
});
