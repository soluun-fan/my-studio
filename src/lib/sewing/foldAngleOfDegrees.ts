/**
 * CLO's fold angle (0–360°, 180° lying flat, towards 0° folding to the pattern's face) as the solver's crease angle: radians from
 * flat, positive towards the face (as a dart's). Values outside 0–360° are held to it.
 */
export function foldAngleOfDegrees(degrees: number): number {
  return ((180 - Math.min(360, Math.max(0, degrees))) * Math.PI) / 180;
}
