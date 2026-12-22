import { useId } from "react";
import type { ImageFabric } from "@/lib/cloth/imageFabrics";
import type { PatternPiece } from "@/types/pattern";

/**
 * A fabric woven from pictures (D-77: the хантааз brocade) on one 2D piece, true to size: one tile of its picture every
 * 20 × 29 cm (cm on the sheet), upright along the grain, inside the cut line. Screen only, like the print fill.
 */
export default function PiecePictureFill({ piece, fabric }: { piece: PatternPiece; fabric: ImageFabric }) {
  const id = useId();
  const { minX, minY, maxX, maxY } = piece.bounds, width = fabric.widthMm / 10, height = fabric.heightMm / 10;
  return (
    <g data-ui="true" data-picture-fill={piece.id} style={{ pointerEvents: "none" }}>
      <defs>
        <clipPath id={`${id}clip`}><path d={piece.cutPath} /></clipPath>
        <pattern id={`${id}tile`} patternUnits="userSpaceOnUse" width={width} height={height}>
          <image href={`${fabric.folder}/color.jpg`} width={width} height={height} preserveAspectRatio="none" />
        </pattern>
      </defs>
      <rect x={minX} y={minY} width={maxX - minX} height={maxY - minY} fill={`url(#${id}tile)`} clipPath={`url(#${id}clip)`} opacity={0.85} />
    </g>
  );
}
