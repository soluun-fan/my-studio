import type { Vector3 } from "three";
import type { Mannequin, MannequinMesh } from "@/types/mannequin";

/** Sent to 0.1 mm. */
const round = (value: number) => Math.round(value * 1e4) / 1e4;
const spot = ({ x, y, z }: Vector3): [number, number, number] => [x, y, z];

/** A mannequin as plain numbers for the browser (`mannequinOfMesh` reads it back). */
export function meshOfMannequin({ surface: { positions, triangles, parts }, arms, landmarks, measures, neckEnd, bottomEnd, heads, floorY }: Mannequin): MannequinMesh {
  const regions = [...new Set(parts)];
  return {
    position: Array.from(positions, round), index: Array.from(triangles), neckEnd, bottomEnd, heads, landmarks, measures, floorY,
    regions, region: parts.map((part) => regions.indexOf(part)),
    arms: arms.map(({ side, radii, joint, elbow, wrist, hand }) => ({ side, radii, joint: spot(joint), elbow: spot(elbow), wrist: spot(wrist), hand: spot(hand) })),
  };
}
