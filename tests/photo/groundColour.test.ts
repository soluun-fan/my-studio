import { describe, expect, it } from "vitest";
import { groundColour } from "@/lib/photo/groundColour";

/** A `size` square picture: a red cloth round a blue middle, or noise all over. */
function picture(size: number, isNoise: boolean): Uint8ClampedArray {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const at = (y * size + x) * 4, inner = x > 2 && y > 2 && x < size - 3 && y < size - 3;
    const rgb = isNoise ? [(x * 97 + y * 31) % 256, (x * 13 + y * 71) % 256, (x * 53) % 256] : inner ? [20, 40, 200] : [200 + (x % 3), 30, 30];
    data.set([...rgb, 255], at);
  }
  return data;
}

describe("the cloth round a decoration cut from a photo (D-82)", () => {
  it("is the middle colour of the outer ring when the ring is mostly one colour", () => {
    const ground = groundColour(picture(20, false), 20, 20)!;
    expect(ground[0]).toBeGreaterThanOrEqual(200);
    expect(ground.slice(1)).toEqual([30, 30]);
  });

  it("is none when the box cut into a print: nothing is made clear", () => {
    expect(groundColour(picture(20, true), 20, 20)).toBeNull();
  });
});
