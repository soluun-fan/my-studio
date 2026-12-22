import { orientPanels } from "@/lib/drape/orientPanels";
import type { MeshedPanel } from "@/types/drape";
import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/**
 * Turns every piece's triangles to face away from the body, judged by the first piece, which lies round the trunk, and carried on
 * across the seams. A belt tied over the garment (`isOver`) is sewn to none of them, so it is judged by itself: left inside out,
 * contact held the cloth on its wrong side and it slipped under the garment.
 */
export function faceOutward({ panels, first }: CutGarment, arranged: Float64Array, pieces: GarmentDesign["pieces"]) {
  const isOutward = ({ triangles }: MeshedPanel, start: number) => {
    let outward = 0;
    for (let t = 0; t < triangles.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => (start + triangles[t + k]) * 3);
      const ux = arranged[b] - arranged[a], uy = arranged[b + 1] - arranged[a + 1], uz = arranged[b + 2] - arranged[a + 2];
      const vx = arranged[c] - arranged[a], vy = arranged[c + 1] - arranged[a + 1], vz = arranged[c + 2] - arranged[a + 2];
      outward += (uy * vz - uz * vy) * arranged[a] + (ux * vy - uy * vx) * arranged[a + 2];
    }
    return outward > 0;
  };
  orientPanels(panels, (panel) => isOutward(panel, first[0]));
  pieces.forEach(({ placement }, k) => { if (placement.isOver) orientPanels([panels[k]], (panel) => isOutward(panel, first[k])); });
}
