import { orientPanels } from "@/lib/drape/orientPanels";
import type { CutGarment } from "./cutGarment";

/** Turns every piece's triangles to face away from the body, judged by the first piece, which lies round the trunk. */
export function faceOutward({ panels, first }: CutGarment, arranged: Float64Array) {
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
}
