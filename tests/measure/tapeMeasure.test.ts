import { describe, expect, it } from "vitest";
import { bodyGirthAt } from "@/lib/measure/bodyGirthAt";
import { garmentGirthAt } from "@/lib/measure/garmentGirthAt";
import { tapeLoopOf } from "@/lib/measure/tapeLoopOf";
import type { DrapedPart } from "@/types/drape";

/** An open tube of the given radius round the y axis, centred at (cx, cz), from y 0 to 1 m. */
function tube(radius: number, cx = 0, cz = 0, sides = 64) {
  const position: number[] = [], index: number[] = [];
  for (let k = 0; k < sides; k++) {
    const angle = (k / sides) * Math.PI * 2;
    position.push(cx + radius * Math.cos(angle), 0, cz + radius * Math.sin(angle), cx + radius * Math.cos(angle), 1, cz + radius * Math.sin(angle));
    const [a, b, c, d] = [2 * k, 2 * k + 1, (2 * k + 2) % (2 * sides), (2 * k + 3) % (2 * sides)];
    index.push(a, c, b, b, c, d);
  }
  return { position, index };
}

const part = (pieceId: DrapedPart["pieceId"], shape: ReturnType<typeof tube>) => ({ pieceId, ...shape }) as unknown as DrapedPart;

describe("3D tape measure (D10)", () => {
  it("a tape round a square of side 1 is 4 long", () => {
    expect(tapeLoopOf([0, 0, 1, 0, 1, 1, 0, 1, 0.5, 0.5])?.girth).toBeCloseTo(4, 9);
    expect(tapeLoopOf([0, 0, 1, 1])).toBeNull();
  });

  it("goes round the garment's body pieces, not its sleeves, and is null above it", () => {
    const body = part("front", tube(0.15)), sleeve = part("sleeve", tube(0.05, 0.3));
    const loop = garmentGirthAt([body, sleeve], 0.5);
    expect(loop?.girth).toBeCloseTo(2 * Math.PI * 0.15, 2);
    expect(garmentGirthAt([body], 1.5)).toBeNull();
  });

  it("goes round the trunk and both legs, never the arms", () => {
    const trunk = tube(0.14), leftLeg = tube(0.06, -0.08), rightLeg = tube(0.06, 0.08), arm = tube(0.04, 0.3);
    const parts = [trunk, leftLeg, rightLeg, arm];
    const position = parts.flatMap((shape) => shape.position);
    let offset = 0;
    const index: number[] = [], region: number[] = [];
    parts.forEach((shape, at) => {
      index.push(...shape.index.map((i) => i + offset));
      region.push(...Array<number>(shape.position.length / 3).fill(at));
      offset += shape.position.length / 3;
    });
    const regions = ["torso", "legLeft", "legRight", "armLeft"] as const;
    const onlyTrunk = bodyGirthAt({ position, index, regions: [...regions], region: region.map((r) => (r === 1 || r === 2 ? 3 : r)) }, 0.5);
    expect(onlyTrunk?.girth).toBeCloseTo(2 * Math.PI * 0.14, 2);
    // Both legs, wrapped together: two half circles and the two straight spans between them.
    const legsOnly = bodyGirthAt({ position: [...leftLeg.position, ...rightLeg.position], index: [...leftLeg.index, ...rightLeg.index.map((i) => i + 128)], regions: ["legLeft", "legRight"], region: [...Array<number>(128).fill(0), ...Array<number>(128).fill(1)] }, 0.5);
    expect(legsOnly?.girth).toBeCloseTo(2 * Math.PI * 0.06 + 2 * 0.16, 2);
  });
});
