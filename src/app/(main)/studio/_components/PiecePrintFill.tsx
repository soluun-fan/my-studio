import { useId } from "react";
import { IMAGE_FABRICS } from "@/lib/cloth/imageFabrics";
import { FABRIC_TILE_MM } from "@/lib/constants";
import { BORDER_STRIP } from "@/lib/prints/borderStrip";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import { badgePlacement } from "@/lib/prints/badgePlacement";
import { isOverlayPrint } from "@/lib/prints/isOverlayPrint";
import { printOffsets } from "@/lib/prints/printOffsets";
import { PRINT_REPEATS } from "@/lib/prints/printRepeats";
import { printPictureUrl } from "@/lib/prints/printPictureUrl";
import type { PatternPiece } from "@/types/pattern";
import type { PrintLayout } from "../_features/usePrintLayout";
import PiecePictureFill from "./PiecePictureFill";

type PiecePrintFillProps = { piece: PatternPiece; layout: PrintLayout };

const TILE_CM = FABRIC_TILE_MM / 10;
/** Pieces that take sleeve bands (D-79): a sleeve's own piece, its end at the foot. */
const SLEEVE = /sleeve/i;

/**
 * The cloth's print on one 2D piece, true to size and along its grain (D-72): the print's repeat set where matching puts it,
 * the border of хээ standing on the hem, and the placed motif; inside the cut line, under the piece's lines. Screen only: the
 * export carries the marks (`PrintMarksLayer`), not the ink.
 */
export default function PiecePrintFill({ piece, layout }: PiecePrintFillProps) {
  const id = useId();
  const { look, plan } = layout;
  const dye = pieceDyeOf(look.dye, plan, piece.id);
  const offset = (dye.print === look.dye.print ? layout.offsets : printOffsets(look.pattern, dye.print, plan))[piece.id] ?? { dx: 0, dy: 0 };
  const bands = plan?.sleeveBands && SLEEVE.test(piece.id) ? plan.sleeveBands : undefined;
  const hem = layout.hems[piece.id], border = bands ?? plan?.border, motif = layout.motif?.piece === piece.id ? layout.motif : null;
  const badge = plan?.badge ? badgePlacement(look.pattern, plan.badge) : null, badgeHere = badge?.piece === piece.id ? badge : null;
  const pictures = look.fabric ? IMAGE_FABRICS[look.fabric] : undefined;
  if (pictures && dye.print === "plain" && !(hem && border) && !motif && !badgeHere) return <PiecePictureFill piece={piece} fabric={pictures} />;
  if (dye.print === "plain" && dye.hex === look.dye.hex && !(hem && border) && !motif && !badgeHere) return null;
  const { minX, minY, maxX, maxY } = piece.bounds, centre = layout.anchors[piece.id]?.foldX ?? 0;
  const depth = border?.depthCm ?? 0, repeat = depth / BORDER_STRIP.heightOverWidth;
  // A figured print repeats at its own size, a photo's tile at the size it was cut (D-79).
  const photoTile = dye.print === "photo" ? plan?.photoTile : undefined;
  const tileCm = photoTile ? photoTile.widthCm : isOverlayPrint(dye.print) && PRINT_REPEATS[dye.print].u ? PRINT_REPEATS[dye.print].u / 10 : TILE_CM;
  const tileSrc = photoTile ? photoTile.src : printPictureUrl({ tile: dye });
  return (
    <g data-ui="true" data-print-fill={piece.id} style={{ pointerEvents: "none" }}>
      <defs>
        <clipPath id={`${id}clip`}><path d={piece.cutPath} /></clipPath>
        <pattern id={`${id}tile`} patternUnits="userSpaceOnUse" width={tileCm} height={tileCm} patternTransform={`translate(${-offset.dx} ${-offset.dy})`}>
          <image href={tileSrc} width={tileCm} height={tileCm} preserveAspectRatio="none" />
        </pattern>
        {hem && border && (
          <pattern id={`${id}strip`} patternUnits="userSpaceOnUse" width={repeat} height={depth} patternTransform={`translate(${centre - repeat / 2} ${hem.y - depth})`}>
            <image href={printPictureUrl({ strip: border.khee, hex: border.hex ?? dye.printHex })} width={repeat} height={depth} preserveAspectRatio="none" />
          </pattern>
        )}
      </defs>
      <g clipPath={`url(#${id}clip)`}>
        <rect x={minX} y={minY} width={maxX - minX} height={maxY - minY} fill={`url(#${id}tile)`} opacity={0.85} />
        {hem && border && <rect x={minX} y={hem.y - depth} width={maxX - minX} height={depth} fill={`url(#${id}strip)`} />}
        {motif && plan?.motif && (
          <image href={printPictureUrl({ motif: plan.motif.khee, hex: plan.motif.hex ?? dye.printHex })} x={motif.x - motif.width / 2} y={motif.y - motif.width / 2} width={motif.width} height={motif.width} opacity={motif.isBehindFold ? 0.55 : 1} />
        )}
        {badgeHere && <image href={badgeHere.src} x={badgeHere.x - badgeHere.width / 2} y={badgeHere.y - badgeHere.width / 2} width={badgeHere.width} height={badgeHere.width} />}
      </g>
    </g>
  );
}
