/**
 * Whether an RGB colour is in the range of human skin under daylight (Kovač, Peer and Solina 2003, "Human skin colour clustering
 * for face detection", the uniform-daylight rule). Arms and necks inside a garment's box are dropped with it, so a bare arm is
 * not taken for a contrasting sleeve.
 */
export function isSkinColour([red, green, blue]: number[]): boolean {
  return red > 95 && green > 40 && blue > 20 && Math.max(red, green, blue) - Math.min(red, green, blue) > 15 && Math.abs(red - green) > 15 && red > green && red > blue;
}
