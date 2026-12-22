import { useContext, useMemo } from "react";
import type { BufferGeometry } from "three";
import { BORDER_STRIP } from "@/lib/prints/borderStrip";
import { isOverlayPrint } from "@/lib/prints/isOverlayPrint";
import { PRINT_REPEATS } from "@/lib/prints/printRepeats";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import { printPictureUrl } from "@/lib/prints/printPictureUrl";
import type { Affine } from "@/lib/graphics/graphicUvMatrix";
import type { ClothPieceId } from "@/types/freePiece";
import { ClothLookContext } from "../_features/ClothLookContext";
import { partUvBox } from "../_features/partUvBox";
import { usePartPrintShift } from "../_features/usePartPrintShift";
import BorderDecal from "./BorderDecal";
import GraphicDecal from "./GraphicDecal";
import PieceGraphics from "./PieceGraphics";
import PrintRepeatDecal from "./PrintRepeatDecal";

type PartPrintDecalsProps = { geometry: BufferGeometry; pieceId: ClothPieceId; finish?: "fabric" | "band"; partKey?: string };

/** Pieces that carry no hem border: their hem is a sleeve's or band's end, not the garment's. */
const NO_BORDER = /sleeve|collar|band|cuff|pocket|placket|hood|sash|strap|tie/i;
/** How far (m) below the neckline at the centre a placed motif's top sits, as on the 2D piece (`motifPlacement`). */
const BELOW_NECK_M = 0.06;
/** A badge from a photo (D-79): its top this far (m) below the neck, and on the left chest this far off the centre line. */
const BADGE = { belowNeck: 0.07, offCentre: 0.09 };
/** Sleeve bands go round tee, dress and jacket sleeves, whose end is the foot of their layout (not yet the deel's: its 3D sleeve lies another way). */
const BANDED_SLEEVE = /^(?!deel).*sleeve/i;

/**
 * The border of хээ along a piece's hem and the motif placed on its centre line (D-72), on the cloth in 3D, draped or live: found
 * from the piece's texture layout (its flat cut shape), so they stay where the pattern puts them however the cloth hangs.
 */
export default function PartPrintDecals({ geometry, pieceId, finish, partKey }: PartPrintDecalsProps) {
  const look = useContext(ClothLookContext);
  const box = useMemo(() => partUvBox(geometry), [geometry]);
  const shift = usePartPrintShift(pieceId);
  const plan = look?.spec.prints;
  if (!look || !box || finish === "band") return null;
  const dye = pieceDyeOf(look.dye, plan, pieceId), ink = dye.printHex;
  // A figured print or a photo's tile at its own size over the yarns (D-79).
  const photoTile = dye.print === "photo" ? plan?.photoTile : undefined;
  const overlay = !isOverlayPrint(dye.print) ? null : photoTile ? { src: photoTile.src, tileMm: photoTile.widthCm * 10 }
    : dye.print === "photo" ? null : { src: printPictureUrl({ overlay: dye }), tileMm: PRINT_REPEATS[dye.print].u };
  const graphics = <PieceGraphics geometry={geometry} pieceId={pieceId} finish={finish} partKey={partKey} />;
  const repeat = overlay && <PrintRepeatDecal geometry={geometry} src={overlay.src} tileMm={overlay.tileMm} shift={shift} />;
  if (!plan) return <>{repeat}{graphics}</>;
  const { border, motif, sleeveBands, badge } = plan;
  const hasBorder = border && !NO_BORDER.test(pieceId), hasBands = sleeveBands && BANDED_SLEEVE.test(pieceId);
  const word = motif?.at === "centreBack" ? /back/i : /front/i, hasMotif = motif && word.test(pieceId) && !/inner|band|collar/i.test(pieceId);
  const width = (motif?.widthCm ?? 0) / 100, top = box.centreTopV - BELOW_NECK_M;
  // The motif's picture: 0 to 1 across from its left edge, 0 at its foot to 1 at its head.
  const map: Affine = [1 / width, 0, 0.5, 0, 1 / width, -(top - width) / width];
  const badgeWord = badge?.at === "centreBack" ? /back/i : /front/i, hasBadge = badge && badgeWord.test(pieceId) && !/inner|band|collar/i.test(pieceId);
  const badgeWidth = (badge?.widthCm ?? 0) / 100, badgeTop = box.centreTopV - BADGE.belowNeck, badgeU = badge?.at === "leftChest" ? BADGE.offCentre : 0;
  const badgeMap: Affine = [1 / badgeWidth, 0, 0.5 - badgeU / badgeWidth, 0, 1 / badgeWidth, -(badgeTop - badgeWidth) / badgeWidth];
  const strip = (khee: NonNullable<typeof border>["khee"], depthCm: number, hex: string | undefined) => (
    <BorderDecal geometry={geometry} src={printPictureUrl({ strip: khee, hex: hex ?? ink })} heightOverWidth={BORDER_STRIP.heightOverWidth}
      band={{ fromU: -depthCm / 100 / BORDER_STRIP.heightOverWidth / 2, repeatU: depthCm / 100 / BORDER_STRIP.heightOverWidth, footV: box.minV, heightV: depthCm / 100 }} />
  );
  return (
    <>
      {repeat}
      {graphics}
      {hasBorder && strip(border.khee, border.depthCm, border.hex)}
      {hasBands && strip(sleeveBands.khee, sleeveBands.depthCm, sleeveBands.hex)}
      {hasMotif && <GraphicDecal geometry={geometry} src={printPictureUrl({ motif: motif.khee, hex: motif.hex ?? ink })} map={map} />}
      {hasBadge && <GraphicDecal geometry={geometry} src={badge.src} map={badgeMap} />}
    </>
  );
}
