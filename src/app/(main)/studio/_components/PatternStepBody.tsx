import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ClothPieceId } from "@/types/freePiece";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern, GarmentKind, YardageEstimate } from "@/types/pattern";
import { hasPatternProblem } from "../_features/hasPatternProblem";
import FabricNeededSection from "./FabricNeededSection";
import PanelSection from "./PanelSection";
import PatternAdvanced from "./PatternAdvanced";
import PatternChecks from "./PatternChecks";
import PieceThumbs from "./PieceThumbs";

type PatternStepBodyProps = {
  kind: GarmentKind; pattern: DraftedPattern; yardage: YardageEstimate; material: FabricId;
  objects: { selected: React.ReactNode; pieces: React.ReactNode; seams: React.ReactNode };
  pick: { selected: ClothPieceId | null; onSelect: (piece: ClothPieceId) => void };
};

/**
 * Step 3, the pattern (D-103): the fabric to buy, the pieces as pictures, then «Нарийвчилсан» with the checks,
 * the marker, the pieces and seams. A check that is not green comes out to the top. The 2D tools are «Эсгүүр засах» on the pattern view.
 */
export default function PatternStepBody({ kind, pattern, yardage, material, objects, pick }: PatternStepBodyProps) {
  const m = useDictionary().steps.more, hasProblem = hasPatternProblem(pattern, material);
  return (
    <>
      {hasProblem && <PanelSection title={m.checks}><PatternChecks pattern={pattern} material={material} /></PanelSection>}
      <FabricNeededSection kind={kind} pattern={pattern} yardage={yardage} material={material} />
      <PieceThumbs pieces={pattern.pieces} {...pick} />
      <PatternAdvanced key="pattern" pattern={pattern} material={material} objects={objects} />
    </>
  );
}
