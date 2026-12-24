import { useId } from "react";
import { IMAGE_FABRICS } from "@/lib/cloth/imageFabrics";
import type { ClothPieceId } from "@/types/freePiece";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { Marker } from "@/types/marker";
import type { Point } from "@/types/pattern";
import { labelPointOf } from "../_features/labelPointOf";

type FabricLayoutSheetProps = {
  layout: Marker; label: string;
  /** The length to buy (cm) and how it is written beside the cloth; no length: the picture is not what is bought. */
  bought?: { lengthCm: number; text: string }; widthText: string;
  /** Each piece's number, as in the panel. */ order: ClothPieceId[];
  material: FabricId; dye: FabricDye; selected: ClothPieceId | null; onSelect: (piece: ClothPieceId) => void;
};

const pointsOf = (polygon: Point[]) => polygon.map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");

/** The cloth hanging off its roll with every piece where it is cut, in its own fabric, numbered: selvedges at the sides, the length to buy at the right. */
export default function FabricLayoutSheet({ layout, label, bought, widthText, order, material, dye, selected, onSelect }: FabricLayoutSheetProps) {
  const id = useId(), picture = dye.print === "plain" ? IMAGE_FABRICS[material] : undefined;
  const width = layout.widthCm, length = bought?.lengthCm ?? layout.lengthCm;
  const fill = picture ? `url(#${id}cloth)` : dye.hex;
  // The marker runs along x; here the length hangs down: a quarter turn, never a mirror.
  const turned = layout.placements.map((placed) => ({ ...placed, outline: placed.outline.map((polygon) => polygon.map(({ x, y }) => ({ x: width - y, y: x }))) }));
  // The picked piece last, so its light edge lies over its neighbours.
  const pieces = [...turned].sort((a, b) => Number(a.pieceId === selected) - Number(b.pieceId === selected));
  return (
    <svg role="img" aria-label={label} viewBox={`-6 -18 ${width + 34} ${length + 22}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {picture && (
        <defs>
          <pattern id={`${id}cloth`} patternUnits="userSpaceOnUse" width={picture.widthMm / 10} height={picture.heightMm / 10}>
            <image href={`${picture.folder}/color.jpg`} width={picture.widthMm / 10} height={picture.heightMm / 10} preserveAspectRatio="none" />
          </pattern>
        </defs>
      )}
      <text x={width / 2} y={-10} textAnchor="middle" fontSize={5} fontWeight={600} className="fill-ink-2">{widthText}</text>
      <rect width={width} height={length} style={{ fill }} opacity={0.28} />
      <rect x={-3} y={-7} width={width + 6} height={7} rx={3.5} style={{ fill }} opacity={0.7} />
      {pieces.map((placed) => {
        const isPicked = placed.pieceId === selected;
        const at = labelPointOf(placed.outline.reduce((big, polygon) => (polygon.length > big.length ? polygon : big)));
        return (
          <g key={`${placed.pieceId}-${placed.copy}`} onClick={() => onSelect(placed.pieceId)} className="cursor-pointer">
            {placed.outline.map((polygon, k) => (
              <polygon key={k} points={pointsOf(polygon)} strokeLinejoin="round" strokeWidth={isPicked ? 1.4 : 0.5} style={{ fill, stroke: isPicked ? "var(--ink)" : "var(--app)" }} />
            ))}
            <circle cx={at.x} cy={at.y} r={3.2} style={{ fill: isPicked ? "var(--ink)" : "var(--app)" }} />
            <text x={at.x} y={at.y + 1.5} textAnchor="middle" fontSize={4.2} fontWeight={700} style={{ fill: isPicked ? "var(--app)" : "var(--ink)" }}>{order.indexOf(placed.pieceId) + 1}</text>
          </g>
        );
      })}
      {bought && (
        <g className="stroke-accent-strong" strokeWidth={0.8}>
          <path d={`M${width + 6} 0h4M${width + 6} ${length}h4M${width + 8} 0V${length}`} fill="none" />
          <text x={width + 11} y={length / 2 + 2} fontSize={6} fontWeight={700} stroke="none" className="fill-accent-strong">{bought.text}</text>
        </g>
      )}
    </svg>
  );
}
