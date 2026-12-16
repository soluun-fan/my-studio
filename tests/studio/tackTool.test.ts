import { describe, expect, it } from "vitest";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { tackPointOf } from "@/app/(main)/studio/_features/tackPointOf";
import { tackTool } from "@/app/(main)/studio/_features/tackTool";
import type { Tack } from "@/types/layers";

/** A piece's cloth: three points at flat x 0.1, 0.2, 0.3 m, its texture the flat piece turned over (x too when face down). */
const cloth = (face: 1 | -1) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("uv", new Float32BufferAttribute([0.1 * face, 0, 0.2 * face, -0.1, 0.3 * face, -0.2], 2));
  geometry.morphAttributes.position = [new Float32BufferAttribute([0.5 + 0.1, 1, 0, 0.5 + 0.2, 0.9, 0, 0.5 + 0.3, 0.8, 0], 3)];
  return geometry;
};

describe("tackPointOf", () => {
  it("reads a cloth point back in the piece's flat frame (cm), face up or face down", () => {
    expect(tackPointOf(cloth(1), { x: 0.2, y: -0.1 })).toEqual({ x: 20, y: 10 });
    expect(tackPointOf(cloth(-1), { x: -0.2, y: -0.1 })).toEqual({ x: 20, y: 10 });
  });
});

describe("tackTool", () => {
  it("adds a tack from the start to the second click's piece, to the avatar, or as a pin, on the piece it starts on", () => {
    const added: Tack[] = [];
    tackTool.setOn(true);
    tackTool.register({ piece: "front", add: (tack) => added.push(tack) });
    tackTool.clickCloth({ piece: "front", at: { x: 1, y: 2 } }, [0, 1, 0]);
    expect(tackTool.snapshot().start?.piece).toBe("front");
    tackTool.clickCloth({ piece: "sleeve", at: { x: 3, y: 4 }, cut: "sleeveRight" }, [0, 1, -0.1]);
    tackTool.clickCloth({ piece: "front", at: { x: 5, y: 6 } }, [0.1, 1, 0]);
    tackTool.finish("pin");
    tackTool.clickCloth({ piece: "front", at: { x: 7, y: 8 } }, [0, 1, 0]);
    tackTool.finish("avatar");
    tackTool.clickCloth({ piece: "front", at: { x: 9, y: 9 } }, [0, 1, 0]);
    tackTool.cancel();
    expect(added).toEqual([
      { at: { x: 1, y: 2 }, to: { piece: "sleeve", at: { x: 3, y: 4 }, cut: "sleeveRight" }, strength: 1 },
      { at: { x: 5, y: 6 }, to: { world: [0.1, 1, 0] }, strength: 1 },
      { at: { x: 7, y: 8 }, to: { avatar: true }, strength: 1 },
    ]);
    expect(tackTool.snapshot().start).toBeNull();
    tackTool.register(null);
    tackTool.setOn(false);
  });
});
