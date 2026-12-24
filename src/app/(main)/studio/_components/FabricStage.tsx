import { FABRIC_WIDTH_CM } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ClothPieceId } from "@/types/freePiece";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import { fabricToBuy } from "../_features/fabricToBuy";
import { lengthValue } from "../_features/lengthValue";
import { useFabricLength } from "../_features/useFabricLength";
import { useStudioSettings } from "../_features/useStudioSettings";
import FabricLayoutSheet from "./FabricLayoutSheet";

type FabricStageProps = {
  pattern: DraftedPattern; yardage: YardageEstimate; material: FabricId; dye: FabricDye;
  selected: ClothPieceId | null; onSelect: (piece: ClothPieceId) => void;
  /** «Даавуун дээр» covers the pattern sheet; «Хэсгээр» shows it, with its tools. */
  isShown: boolean; onShow: (isShown: boolean) => void;
};

/** Step 3's view: the pieces laid on the fabric to buy, or the pattern sheet under it. Its switch stands at the foot of both. */
export default function FabricStage({ pattern, yardage, material, dye, selected, onSelect, isShown, onShow }: FabricStageProps) {
  const t = useDictionary(), m = t.steps.more, { units } = useStudioSettings(), unit = t.pattern.units[units];
  const { layout, lengthCm, isDrawn } = fabricToBuy(pattern.pieces, material, yardage), { value, unitName } = useFabricLength(lengthCm);
  const width = lengthValue(FABRIC_WIDTH_CM, units, 0);
  const label = fillTemplate(t.marker.sheet, { count: layout.placements.length, width, length: lengthValue(Math.ceil(layout.lengthCm), units, 0), unit });
  const choice = (isOn: boolean) => `h-9 rounded-md px-4 text-[13px] font-semibold transition ${isOn ? "bg-surface-3 text-ink" : "text-ink-2 hover:text-ink"}`;
  return (
    <>
      {isShown && layout.placements.length > 0 && (
        <div className="absolute inset-0 z-20 bg-app px-4 pt-4 pb-16">
          <FabricLayoutSheet layout={layout} label={label} bought={isDrawn ? { lengthCm, text: `${value} ${unitName}` } : undefined} widthText={`${width} ${unit}`}
            order={pattern.pieces.map(({ id }) => id)} material={material} dye={dye} selected={selected} onSelect={onSelect} />
        </div>
      )}
      <div role="group" className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-0.5 rounded-lg border border-line bg-surface p-0.5 whitespace-nowrap shadow max-md:bottom-14">
        <button type="button" aria-pressed={isShown} onClick={() => onShow(true)} className={choice(isShown)}>{m.onFabric}</button>
        <button type="button" aria-pressed={!isShown} onClick={() => onShow(false)} className={choice(!isShown)}>{m.byPiece}</button>
      </div>
    </>
  );
}
