import type { DressPattern } from "@/types/dressPattern";
import type { Dictionary } from "@/types/i18n";
import { layoutPieces } from "../_features/layoutPieces";
import { sheetSize } from "../_features/sheetSize";
import PatternPieceShape from "./PatternPieceShape";
import TestSquare from "./TestSquare";

type PatternSvgProps = {
  pattern: DressPattern;
  text: Dictionary["dress"];
  altPieceNames: Dictionary["dress"]["pattern"]["pieces"];
};

/** All pieces at 1:1: one SVG unit is one millimetre, and the SVG's size is set in mm. */
export default function PatternSvg({
  pattern,
  text,
  altPieceNames,
}: PatternSvgProps) {
  const layout = layoutPieces(pattern.pieces);
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      {...sheetSize("true", layout.width, layout.height)}
      className="block max-w-none"
      role="img"
      aria-label={text.pattern.title}
    >
      {layout.placed.map(({ piece, offset }, index) => (
        <PatternPieceShape
          key={piece.id}
          piece={piece}
          notches={pattern.notches.filter(
            (notch) => notch.pieceId === piece.id,
          )}
          altName={altPieceNames[piece.id]}
          colourIndex={(index % 5) + 1}
          offset={offset}
          text={text.pattern}
          grainLabel={text.sheet.grain}
        />
      ))}
      <TestSquare
        at={layout.testSquare.at}
        size={layout.testSquare.size}
        label={text.sheet.testSquare}
      />
    </svg>
  );
}
