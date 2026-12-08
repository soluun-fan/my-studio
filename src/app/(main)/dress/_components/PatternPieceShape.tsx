import { outlineToPath } from "@/lib/pattern/outlineToPath";
import { pointsToPath } from "@/lib/pattern/pointsToPath";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DressPiece, Notch } from "@/types/dressPattern";
import type { Dictionary } from "@/types/i18n";
import type { Point } from "@/types/pattern";
import { edgeRuns } from "../_features/edgeRuns";
import BlockGrainline from "./BlockGrainline";
import PieceLabel from "./PieceLabel";
import PieceNotches from "./PieceNotches";

type PatternPieceShapeProps = {
  piece: DressPiece;
  notches: Notch[];
  altName: string;
  colourIndex: number;
  offset: Point;
  text: Dictionary["dress"]["pattern"];
  grainLabel: string;
};

/** One piece at 1:1 (mm) as a pattern-maker draws it: cut line, stitching line, notches, dart points, grainline, label. */
export default function PatternPieceShape({ piece, notches, altName, colourIndex, offset, text, grainLabel }: PatternPieceShapeProps) {
  const labelX = piece.grainline.from.x + 10;
  const labelY = (piece.grainline.from.y + piece.grainline.to.y) / 2;
  const cutNote = `${fillTemplate(text.cutQty, { qty: piece.cutQty })}${piece.cutOnFold ? `, ${text.onFold}` : ""}`;
  const cutPath = pointsToPath(piece.cutLine);

  return (
    <g className="piece" data-piece-id={piece.id} transform={`translate(${offset.x} ${offset.y})`}>
      <path className="piece-fill" d={cutPath} fill={`var(--piece-${colourIndex})`} stroke="none" />
      <path className="piece-edge layer-cut" d={cutPath} fill="none" stroke="var(--piece-stroke)" strokeWidth={0.7} />
      <path
        className="layer-seam"
        d={outlineToPath(piece.start, piece.outline)}
        fill="none"
        stroke="var(--seam)"
        strokeWidth={0.5}
        strokeDasharray="3 2"
      />
      <g className="layer-grain">
        <BlockGrainline from={piece.grainline.from} to={piece.grainline.to} label={grainLabel} />
      </g>
      <PieceNotches notches={notches} />
      <g className="layer-seam" fill="none" stroke="var(--seam)" strokeWidth={0.4}>
        {piece.darts.map((dart) => (
          <circle key={dart.id} cx={dart.apex.x} cy={dart.apex.y} r={1.6} />
        ))}
      </g>
      <PieceLabel
        at={{ x: labelX, y: labelY - 14 }}
        name={text.pieces[piece.id]}
        altName={altName}
        lines={[cutNote, `${text.label.size} · ${text.label.fabric}`, text.label.allowance]}
      />
      <g fill="none" stroke="var(--accent)" strokeOpacity={0} strokeWidth={7} strokeLinecap="round">
        {edgeRuns(piece).map((run, index) => (
          <path key={`${run.edgeId}-${index}`} className="edge-hit" data-edge-id={run.edgeId} d={run.d} />
        ))}
      </g>
    </g>
  );
}
