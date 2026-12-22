import type { DrapeMesh, PieceFabrics } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";
import { drawnInShare } from "./drawnInShare";
import { middleOf } from "./middleOf";
import { pieceContactSlots } from "./pieceContactSlots";
import { pieceFabricSlots } from "./pieceFabricSlots";
import { pieceStiffen } from "./pieceStiffen";
import { steamShare } from "./steamShare";

/** Size (share) of a piece's cloth across and along the grain from its shrinkage (%), kept within what the schema allows. */
const sizeOf = (percent: number | undefined) => Math.min(1.2, Math.max(0.8, (percent ?? 100) / 100));
/** How a piece's own settings change the fabric it is cut from, and a name for that change; nothing when they don't. */
function changeOf(area: number): [string, (fabric: FabricPreset) => FabricPreset] | undefined {
  // Shrunk, its fibres stay: the same mass on less area.
  return area === 1 ? undefined : [`${area}`, (fabric) => ({ ...fabric, gsm: fabric.gsm / area })];
}

/**
 * What the sewn cloth takes from its pieces' own settings: fabric per piece, layer and contact thickness (D3), Strengthen (D2), shrinkage (D6,
 * CLO's Shrinkage Weft / Warp). A shrunk piece's flat shape is scaled across (x) and along (y) the grain, the
 * solver's rest shape, so the cloth draws up as washed cloth does; its fabric is made heavier per m² by the same share (and so
 * bends that much stiffer, as shrunk cloth does). With none of these the cloth is
 * what `clothOf` and `pieceFabricSlots` give, to the bit. Steamed spots (D7) scale the rest shape there only, the mass unchanged. Every field is set, so a live cloth changed back to plain loses them.
 */
export function pieceSlots(design: GarmentDesign, cut: CutGarment, main: FabricPreset, pieces?: PieceFabrics, contacts?: PieceContacts): Pick<DrapeMesh, "fabrics" | "cloth" | "contactLayers" | "corners" | "stiffen"> {
  const { fabrics, cloth } = pieceFabricSlots(design, cut, main, pieces);
  const sizes = design.pieces.map((piece) => [sizeOf(contacts?.[piece.pieceId]?.weftPct), sizeOf(contacts?.[piece.pieceId]?.warpPct)]);
  const corners: number[] = [];
  design.pieces.forEach((piece, k) => {
    // A piece switched off (D2) is not cloth: `clothOf` leaves out its triangles.
    if (contacts?.[piece.pieceId]?.state === "off") return;
    const panel = cut.panels[k], xs = panel.points.map((point) => point.x);
    // As `clothOf`: an elasticated piece's rest length is its elastic's.
    const gather = piece.elasticLength ? piece.elasticLength / (Math.max(...xs) - Math.min(...xs)) : 1;
    const [weft, warp] = sizes[k], steam = contacts?.[piece.pieceId]?.steam;
    for (let t = 0; t < panel.triangles.length; t += 3) {
      // Steam (D7) scales each triangle's own rest shape by the share at its middle: the triangles' corners are kept apart.
      const [a, b, c] = [0, 1, 2].map((corner) => panel.points[panel.triangles[t + corner]]);
      const share = steam?.length ? steamShare(steam, { x: ((a.x + b.x + c.x) / 3) * 100, y: ((a.y + b.y + c.y) / 3) * 100 }) : 1;
      const drawn = design.drawnIn ? gather * drawnInShare(design, piece, middleOf(panel.points, panel.triangles, t)) : gather;
      for (const point of [a, b, c]) corners.push(share === 1 ? point.x * drawn * weft : point.x * drawn * weft * share, share === 1 ? point.y * warp : point.y * warp * share);
    }
  });
  const contactLayers = pieceContactSlots(design, cut, contacts), stiffen = pieceStiffen(design, cut, contacts);
  const changes = design.pieces.map((piece, k) => changeOf(sizes[k][0] * sizes[k][1]));
  if (changes.every((change) => !change)) return { fabrics, cloth, contactLayers, corners: Float64Array.from(corners), stiffen };
  const base = cloth ?? new Uint8Array(cut.sewnCount), slots = Uint8Array.from(base), presets = [...(fabrics ?? [main])];
  const made = new Map<string, number>();
  changes.forEach((change, k) => {
    if (!change) return;
    const [name, changed] = change;
    for (const particle of cut.panels[k].particleOf) {
      // From the fabric it was cut from, so a seam point between two changed pieces is not changed twice.
      const own = base[particle], key = `${own}:${name}`;
      if (!made.has(key)) made.set(key, presets.push(changed(presets[own])) - 1);
      slots[particle] = made.get(key)!;
    }
  });
  return { fabrics: presets, cloth: slots, contactLayers, corners: Float64Array.from(corners), stiffen };
}
