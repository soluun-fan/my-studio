import type { Figure, TorsoProfile } from "@/types/garment3d";
import type { Measurements } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";

/** How far (m) a dress form reaches below the garment's hem. */
const BELOW_HEM = 0.12;

/** The mannequin's torso as it is both drawn and draped on: sized to the body, never to the garment's fit. */
export function mannequinTorso(measurements: Measurements, garmentHemY: number, { kind, gender }: Figure): TorsoProfile {
  return bodyProfile(measurements, garmentHemY - BELOW_HEM, { kind, gender });
}
