import type { Vector3 } from "three";

/**
 * A shell pieces are wrapped on: an upright or leaning tube whose cross-section is a flat-fronted oval (two half circles of
 * `radius` joined by straight stretches `2 × straight` wide). `centre` is on its axis where `y` is 0; `down` runs along it.
 */
export type Shell = { centre: Vector3; down: Vector3; left: Vector3; front: Vector3; radius: number; /** How much a piece is stretched as it is laid round (1 when missing). */ stretch?: number; straight: number };

/**
 * The point `along` metres round the shell from its front (towards `left`) and `y` metres down it. Walking round the shell is
 * walking on the flat piece, so wrapping never stretches it.
 */
export function shellRound({ centre, down, left, front, radius, straight }: Shell, along: number, y: number): Vector3 {
  const half = 2 * straight + Math.PI * radius;
  const turns = Math.round(along / (2 * half));
  const s = along - turns * 2 * half;
  const side = s < 0 ? -1 : 1, walked = Math.abs(s);
  let across: number, ahead: number;
  if (walked <= straight) { across = walked; ahead = radius; }
  else if (walked <= straight + Math.PI * radius) {
    const angle = (walked - straight) / radius;
    across = straight + radius * Math.sin(angle);
    ahead = radius * Math.cos(angle);
  } else { across = half - walked; ahead = -radius; }
  return centre.clone().addScaledVector(down, y).addScaledVector(left, across * side).addScaledVector(front, ahead);
}
