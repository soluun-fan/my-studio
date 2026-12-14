import type { AvatarDial } from "@/types/garment3d";

/**
 * The body-model targets each avatar dial turns (MakeHuman's measurement targets, `-incr` at +1 and `-decr` at −1). A fuller cup is a
 * smaller underbust under the same bust; longer legs or arms keep the height the avatar was given, so the rest of it is shorter.
 */
const TARGETS: Record<AvatarDial, { names: string[]; sign: 1 | -1 }> = {
  shoulders: { names: ["torso/measure-shoulder-dist"], sign: 1 },
  cup: { names: ["torso/measure-underbust-circ"], sign: -1 },
  torsoLength: { names: ["torso/measure-napetowaist-dist"], sign: 1 },
  armLength: { names: ["arms/measure-upperarm-length", "arms/measure-lowerarm-length"], sign: 1 },
  legLength: { names: ["legs/measure-upperleg-height", "legs/measure-lowerleg-height"], sign: 1 },
  neck: { names: ["neck/measure-neck-circ"], sign: 1 },
  seat: { names: ["buttocks/buttocks-volume"], sign: 1 },
};

/** The target weights an avatar's dials set, clamped to the dials' range (−1 … 1); a dial at 0 adds nothing. */
export function dialWeights(dials: Partial<Record<AvatarDial, number>> = {}): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const [dial, value] of Object.entries(dials) as [AvatarDial, number][]) {
    if (!value) continue;
    const { names, sign } = TARGETS[dial];
    for (const name of names) weights[name] = sign * Math.max(-1, Math.min(1, value));
  }
  return weights;
}
