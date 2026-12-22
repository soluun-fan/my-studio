import { Color } from "three";

/** Most a channel is brightened: a pale dye over a mid-pink ground would otherwise wash the picture out. */
const MOST = 1.6;

/**
 * The colour (linear, may pass 1) a picture is multiplied by so its ground reads as `hex` (linear light, channel by channel): white when they are the
 * same, so the picture shows as it was made.
 */
export function tintOver(hex: string, groundHex: string): readonly [number, number, number] {
  const dye = new Color(hex), ground = new Color(groundHex);
  const ratio = (a: number, b: number) => Math.min(MOST, b > 0.001 ? a / b : 1);
  return [ratio(dye.r, ground.r), ratio(dye.g, ground.g), ratio(dye.b, ground.b)];
}
