import type { DrapeMesh, PieceFabrics } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";
import { pieceContactSlots } from "./pieceContactSlots";
import { pieceFabricSlots } from "./pieceFabricSlots";

/** Size (share) of a piece's cloth across and along the grain from its shrinkage (%), kept within what the schema allows. */
const sizeOf = (percent: number | undefined) => Math.min(1.2, Math.max(0.8, (percent ?? 100) / 100));

/**
 * What the sewn cloth takes from its pieces' own settings: fabric per piece, layer and contact thickness (D3), and shrinkage (D6,
 * CLO's Shrinkage Weft / Warp). A shrunk piece's flat shape is scaled across (x) and along (y) the grain, the solver's rest shape,
 * so the cloth draws up as washed cloth does. Its fibres stay: the same mass on less area, so its fabric is made that much
 * heavier per m² (and so bends that much stiffer, as shrunk cloth does). With no shrinkage the corners are those `clothOf` gives,
 * to the bit. Every field is set, so a live cloth changed back to plain loses what it had.
 */
export function pieceSlots(design: GarmentDesign, cut: CutGarment, main: FabricPreset, pieces?: PieceFabrics, contacts?: PieceContacts): Pick<DrapeMesh, "fabrics" | "cloth" | "contactLayers" | "corners"> {
  const { fabrics, cloth } = pieceFabricSlots(design, cut, main, pieces);
  const sizes = design.pieces.map((piece) => [sizeOf(contacts?.[piece.pieceId]?.weftPct), sizeOf(contacts?.[piece.pieceId]?.warpPct)]);
  const corners: number[] = [];
  design.pieces.forEach((piece, k) => {
    const panel = cut.panels[k], xs = panel.points.map((point) => point.x);
    // As `clothOf`: an elasticated piece's rest length is its elastic's.
    const gather = piece.elasticLength ? piece.elasticLength / (Math.max(...xs) - Math.min(...xs)) : 1;
    const [weft, warp] = sizes[k];
    for (const local of panel.triangles) corners.push(panel.points[local].x * gather * weft, panel.points[local].y * warp);
  });
  const contactLayers = pieceContactSlots(design, cut, contacts);
  if (sizes.every(([weft, warp]) => weft === 1 && warp === 1)) return { fabrics, cloth, contactLayers, corners: Float64Array.from(corners) };
  const base = cloth ?? new Uint8Array(cut.sewnCount), slots = Uint8Array.from(base), presets = [...(fabrics ?? [main])];
  const made = new Map<string, number>();
  design.pieces.forEach((piece, k) => {
    const area = sizes[k][0] * sizes[k][1];
    if (area === 1) return;
    for (const particle of cut.panels[k].particleOf) {
      // From the fabric it was cut from, so a seam point between two shrunk pieces is not made heavier twice.
      const own = base[particle], key = `${own}:${area}`;
      if (!made.has(key)) made.set(key, presets.push({ ...presets[own], gsm: presets[own].gsm / area }) - 1);
      slots[particle] = made.get(key)!;
    }
  });
  return { fabrics: presets, cloth: slots, contactLayers, corners: Float64Array.from(corners) };
}
