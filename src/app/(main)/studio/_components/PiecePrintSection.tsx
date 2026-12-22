import type { Dispatch, SetStateAction } from "react";
import PanelSection from "@/components/workspace/PanelSection";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import type { FabricDye } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { usePrintPlan } from "../_features/usePrintPlan";
import FabricDyeSection from "./FabricDyeSection";

type PiecePrintSectionProps = { spec: GarmentSpec; setSpec: Dispatch<SetStateAction<GarmentSpec>>; piece: ClothPieceId | null; name: string; garment: FabricDye };

/** The selected piece's own colour and print (D-72), or the garment's; "Same as the garment" takes its own away. */
export default function PiecePrintSection({ spec, setSpec, piece, name, garment }: PiecePrintSectionProps) {
  const t = useDictionary().prints;
  const plan = usePrintPlan(setSpec);
  if (!piece) return null;
  const hasOwn = Boolean(spec.prints?.pieces?.[piece]);
  return (
    <PanelSection title={t.piece} meta={name} hint={t.pieceHint}>
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-[12px] text-ink-2">
          <input type="checkbox" checked={!hasOwn} onChange={(event) => plan.setPieceDye(piece, event.target.checked ? null : { print: garment.print })} className="accent-[var(--accent)]" />
          {t.sameAsGarment}
        </label>
        {hasOwn && <FabricDyeSection dye={pieceDyeOf(garment, spec.prints, piece)} onDye={(change) => plan.setPieceDye(piece, change)} />}
      </div>
    </PanelSection>
  );
}
