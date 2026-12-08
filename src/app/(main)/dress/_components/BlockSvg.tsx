import { outlineToPath } from "@/lib/pattern/outlineToPath";
import type { DraftedBlock } from "@/types/dress";
import type { Dictionary } from "@/types/i18n";
import { blockSheetLayout } from "../_features/blockSheetLayout";
import { sheetSize } from "../_features/sheetSize";
import BlockGrainline from "./BlockGrainline";
import ConstructionPoints from "./ConstructionPoints";
import TestSquare from "./TestSquare";

type BlockSvgProps = { block: DraftedBlock; text: Dictionary["dress"]["sheet"] };

/** The block at 1:1: one SVG unit is one millimetre, and the SVG's size is set in mm. */
export default function BlockSvg({ block, text }: BlockSvgProps) {
  const layout = blockSheetLayout(block);
  const p = block.points;

  return (
    <svg
      viewBox={layout.viewBox}
      {...sheetSize("true", layout.width_mm, layout.height_mm)}
      className="block max-w-none"
      role="img"
      aria-label={text.blocks[block.blockId].title}
    >
      <g className="layer-guides" stroke="var(--line-strong)" strokeWidth={0.3} strokeDasharray="2 2">
        {block.constructionLines.map((line, index) => (
          <line key={index} x1={line.from.x} y1={line.from.y} x2={line.to.x} y2={line.to.y} />
        ))}
      </g>

      {block.pieces.map((piece, index) => (
        <g key={piece.id} className="piece" data-piece-id={piece.id}>
          <path className="piece-fill" d={outlineToPath(piece.start, piece.outline)} fill={`var(--piece-${index + 1})`} fillOpacity={0.9} />
          <path
            className="piece-edge layer-cut"
            d={outlineToPath(piece.start, piece.outline)}
            fill="none"
            stroke="var(--piece-stroke)"
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
          <g className="layer-grain">
            <BlockGrainline from={piece.grainline.from} to={piece.grainline.to} label={text.grain} />
          </g>
          <text
            className="layer-labels"
            x={piece.grainline.from.x + 12}
            y={(piece.grainline.from.y + piece.grainline.to.y) / 2}
            fill="var(--ink)"
            fontSize={11}
            fontWeight={600}
          >
            {text.pieces[piece.id]}
          </text>
        </g>
      ))}

      <g className="layer-labels" fill="var(--ink-3)" fontSize={6} fontWeight={700}>
        <text x={p["7"].x + 3} y={p["7"].y - 4}>{text.centreBack}</text>
        <text x={p["8"].x - 3} y={p["8"].y - 4} textAnchor="end">{text.centreFront}</text>
      </g>

      <g className="layer-points">
        <ConstructionPoints points={block.points} />
      </g>
      <TestSquare at={layout.testSquare.at} size={layout.testSquare.size} label={text.testSquare} />
    </svg>
  );
}
