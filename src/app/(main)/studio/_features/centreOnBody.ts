import { planeCrossings } from "@/lib/body/planeCrossings";
import type { DrapeMesh } from "@/types/drape";
import type { TorsoProfile } from "@/types/garment3d";
import type { Mannequin, Surface } from "@/types/mannequin";

const smooth = (t: number) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };

/** How far forward (m) the middle of the mannequin's trunk lies at height y. */
function middleAt({ positions, triangles, parts }: Surface, y: number): number {
  const trunk = triangles.filter((_, k) => !parts[triangles[k - (k % 3)]].startsWith("arm"));
  const crossings = planeCrossings(positions, trunk, y).filter((_, k) => k % 2 === 1);
  return (Math.min(...crossings) + Math.max(...crossings)) / 2;
}

/**
 * Puts the body of a tee evenly round the mannequin before it falls. The tee hangs from the shoulders, but a trunk lies
 * ahead of them at the waist (a bust most of all) and further back at the hips: cloth left centred on the shoulders would
 * start inside the chest and be thrown forward.
 */
export function centreOnBody({ positions, isBodice }: DrapeMesh, { armpitY }: TorsoProfile, { surface, landmarks: { waistY, hipY } }: Mannequin) {
  const atWaist = middleAt(surface, waistY), atHip = middleAt(surface, hipY);
  for (let v = 0; v < isBodice.length; v++) {
    if (!isBodice[v]) continue;
    const y = positions[v * 3 + 1];
    positions[v * 3 + 2] += atWaist * smooth((armpitY - y) / (armpitY - waistY)) + (atHip - atWaist) * smooth((waistY - y) / (waistY - hipY));
  }
}
