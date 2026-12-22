import { type Dispatch, type SetStateAction, useContext } from "react";
import PanelSection from "@/components/workspace/PanelSection";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import type { FabricDye } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { usePrintPlan } from "../_features/usePrintPlan";
import FabricDyeSection from "./FabricDyeSection";
import EmbroideryPicker from "./EmbroideryPicker";
import { ClothLookContext } from "../_features/ClothLookContext";

/** `piece`: the one whose colour is shown and embroidered; `also`: pieces of the same part dyed with it (a deel's four edging strips). */
type PiecePrintSectionProps = { spec: GarmentSpec; setSpec: Dispatch<SetStateAction<GarmentSpec>>; piece: ClothPieceId | null; also?: readonly ClothPieceId[]; name: string; garment: FabricDye };

/** The selected piece's own colour and print (D-72), or the garment's ("Same as the garment" takes its own away), and its embroidery. */
export default function PiecePrintSection({ spec, setSpec, piece, also = [], name, garment }: PiecePrintSectionProps) {
  const t = useDictionary().prints;
  const plan = usePrintPlan(setSpec), look = useContext(ClothLookContext);
  if (!piece) return null;
  const dyed = [piece, ...also.filter((id) => id !== piece)];
  const hasOwn = Boolean(spec.prints?.pieces?.[piece]), drafted = look?.pattern.pieces.find(({ id }) => id === piece);
  return (
    <PanelSection title={t.piece} meta={name} hint={t.pieceHint}>
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-[12px] text-ink-2">
          <input type="checkbox" checked={!hasOwn} onChange={(event) => plan.setPieceDye(dyed, event.target.checked ? null : { print: garment.print })} className="accent-[var(--accent)]" />
          {t.sameAsGarment}
        </label>
        {hasOwn && <FabricDyeSection dye={pieceDyeOf(garment, spec.prints, piece)} onDye={(change) => plan.setPieceDye(dyed, change)} />}
        {drafted && <EmbroideryPicker spec={spec} setSpec={setSpec} piece={drafted} hex={pieceDyeOf(garment, spec.prints, piece).printHex} />}
      </div>
    </PanelSection>
  );
}
