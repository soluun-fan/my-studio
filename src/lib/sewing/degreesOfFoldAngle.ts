/** A crease angle (radians from flat, positive towards the face) as CLO's fold angle: 0–360°, 180° flat, rounded to the degree. */
export function degreesOfFoldAngle(angle: number): number {
  return Math.round(180 - (angle * 180) / Math.PI);
}
