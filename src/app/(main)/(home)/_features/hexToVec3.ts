import { Vector3 } from "three";

export function hexToVec3(hex: string): Vector3 {
  const value = parseInt(hex.slice(1), 16);
  return new Vector3(((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255);
}
