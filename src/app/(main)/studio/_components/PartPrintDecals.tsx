import { useContext, useMemo } from "react";
import type { BufferGeometry } from "three";
import { BORDER_STRIP } from "@/lib/prints/borderStrip";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import { printPictureUrl } from "@/lib/prints/printPictureUrl";
import type { Affine } from "@/lib/graphics/graphicUvMatrix";
import type { ClothPieceId } from "@/types/freePiece";
import { ClothLookContext } from "../_features/ClothLookContext";
import { partUvBox } from "../_features/partUvBox";
import BorderDecal from "./BorderDecal";
import GraphicDecal from "./GraphicDecal";
import PieceGraphics from "./PieceGraphics";

type PartPrintDecalsProps = { geometry: BufferGeometry; pieceId: ClothPieceId; finish?: "fabric" | "band" };

/** Pieces that carry no hem border: their hem is a sleeve's or band's end, not the garment's. */
const NO_BORDER = /sleeve|collar|band|cuff|pocket|placket|hood|sash|strap|tie/i;
/** How far (m) below the neckline at the centre a placed motif's top sits, as on the 2D piece (`motifPlacement`). */
const BELOW_NECK_M = 0.06;

/**
 * The border of хээ along a piece's hem and the motif placed on its centre line (D-72), on the cloth in 3D, draped or live: found
 * from the piece's texture layout (its flat cut shape), so they stay where the pattern puts them however the cloth hangs.
 */
export default function PartPrintDecals({ geometry, pieceId, finish }: PartPrintDecalsProps) {
  const look = useContext(ClothLookContext);
  const box = useMemo(() => partUvBox(geometry), [geometry]);
  const plan = look?.spec.prints;
  if (!look || !box || finish === "band") return null;
  const graphics = <PieceGraphics geometry={geometry} pieceId={pieceId} finish={finish} />;
  if (!plan) return graphics;
  const ink = pieceDyeOf(look.dye, plan, pieceId).printHex;
  const { border, motif } = plan;
  const hasBorder = border && !NO_BORDER.test(pieceId);
  const word = motif?.at === "centreBack" ? /back/i : /front/i, hasMotif = motif && word.test(pieceId) && !/inner|band|collar/i.test(pieceId);
  const width = (motif?.widthCm ?? 0) / 100, top = box.centreTopV - BELOW_NECK_M;
  // The motif's picture: 0 to 1 across from its left edge, 0 at its foot to 1 at its head.
  const map: Affine = [1 / width, 0, 0.5, 0, 1 / width, -(top - width) / width];
  return (
    <>
      {graphics}
      {hasBorder && (
        <BorderDecal geometry={geometry} src={printPictureUrl({ strip: border.khee, hex: border.hex ?? ink })} heightOverWidth={BORDER_STRIP.heightOverWidth}
          band={{ fromU: -border.depthCm / 100 / BORDER_STRIP.heightOverWidth / 2, repeatU: border.depthCm / 100 / BORDER_STRIP.heightOverWidth, footV: box.minV, heightV: border.depthCm / 100 }} />
      )}
      {hasMotif && <GraphicDecal geometry={geometry} src={printPictureUrl({ motif: motif.khee, hex: motif.hex ?? ink })} map={map} />}
    </>
  );
}
