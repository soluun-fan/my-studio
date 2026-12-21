import { orientPanels } from "@/lib/drape/orientPanels";
import type { GarmentPiece } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/**
 * Turns every piece's triangles to face away from the body, judged by the first piece, which lies round the trunk. A generated part folded
 * down over the cloth it is sewn on top of (`pieces`, `hang: "over"`) then faces the other way: its seam rests folded, not standing up.
 */
export function faceOutward({ panels, first }: CutGarment, arranged: Float64Array, pieces?: readonly GarmentPiece[]) {
  orientPanels(panels, ({ triangles }) => {
    let outward = 0;
    for (let t = 0; t < triangles.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => (first[0] + triangles[t + k]) * 3);
      const ux = arranged[b] - arranged[a], uy = arranged[b + 1] - arranged[a + 1], uz = arranged[b + 2] - arranged[a + 2];
      const vx = arranged[c] - arranged[a], vy = arranged[c + 1] - arranged[a + 1], vz = arranged[c + 2] - arranged[a + 2];
      outward += (uy * vz - uz * vy) * arranged[a] + (ux * vy - uy * vx) * arranged[a + 2];
    }
    return outward > 0;
  });
  pieces?.forEach((piece, k) => {
    if (piece.part?.hang !== "over") return;
    const { triangles } = panels[k];
    for (let t = 0; t < triangles.length; t += 3) [triangles[t + 1], triangles[t + 2]] = [triangles[t + 2], triangles[t + 1]];
  });
}
