import { DirectionalLight, HemisphereLight, Scene } from "three";
import { describe, expect, it } from "vitest";
import { withStillLights } from "@/app/(main)/studio/_features/stillLights";
import { stillSize } from "@/app/(main)/studio/_features/stillSize";

describe("I1 high-quality stills", () => {
  it("gives the long side 2048 or 4096 px and keeps the window's shape", () => {
    expect(stillSize("4k", 0.7)).toEqual({ width: 2867, height: 4096 });
    expect(stillSize("2k", 16 / 9)).toEqual({ width: 2048, height: 1152 });
  });

  it("scales the main light, the fills, the sky and the mirrored studio for a preset, then puts them back", () => {
    const scene = new Scene(), key = new DirectionalLight("#fff", 3.7), fill = new DirectionalLight("#fff", 0.5), sky = new HemisphereLight("#fff", "#888", 0.75);
    key.castShadow = true;
    scene.add(key, fill, sky);
    scene.environmentIntensity = 0.6;
    const undo = withStillLights(scene, "dramatic");
    expect(key.intensity).toBeCloseTo(3.7 * 1.45);
    expect(fill.intensity).toBeCloseTo(0.5 * 0.25);
    expect(sky.intensity).toBeCloseTo(0.75 * 0.3);
    expect(scene.environmentIntensity).toBeCloseTo(0.6 * 0.45);
    undo();
    expect([key.intensity, fill.intensity, sky.intensity, scene.environmentIntensity]).toEqual([3.7, 0.5, 0.75, 0.6]);
  });

  it("leaves the window's lights as they are for the studio preset", () => {
    const scene = new Scene(), key = new DirectionalLight("#fff", 3.7);
    scene.add(key);
    withStillLights(scene, "studio");
    expect(key.intensity).toBe(3.7);
  });
});
