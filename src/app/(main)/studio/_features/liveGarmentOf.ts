import type { DrapedGarment } from "@/types/drape";
import type { LiveClothLink } from "./LiveClothLink";

/**
 * The live cloth as it hangs now, as a garment to save (free mode, plan P4: the browser's drape is the final 3D). It carries what
 * the .glb and .obj files are made of (each piece's points, triangles and texture places); the flat shapes, stitches and pattern
 * lines that only the server's drape has stay empty. Null before the cloth has its pieces and a frame.
 */
export function liveGarmentOf(link: LiveClothLink): DrapedGarment | null {
  const frame = link.frame;
  if (!frame || link.parts.length === 0) return null;
  const parts = link.parts.map((part) => ({
    key: part.key, pieceId: part.pieceId, finish: part.finish, trim: part.trim, offset: [0, 0, 0] as [number, number, number],
    position: Array.from(frame.positions.subarray(part.first * 3, (part.first + part.count) * 3)),
    tightness: Array.from(frame.tightness.subarray(part.first, part.first + part.count)),
    index: part.index, uv: part.uv, flat: [], stitches: [], patternLines: [],
  }));
  return { parts };
}
