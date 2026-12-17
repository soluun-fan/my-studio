import { useDictionary } from "@/lib/i18n/useDictionary";
import { DEFAULT_FOLD } from "@/lib/sewing/defaultFold";
import type { SeamFold } from "@/types/garment";
import type { Seam, SeamKind } from "@/types/sewing";
import FoldFields from "./FoldFields";

type SeamTypeFieldsProps = { seam: Seam; onChange: (change: { kind?: SeamKind; fold?: SeamFold }) => void };

/** CLO's two seam types: Turned (an ordinary seam) and Custom Angle; a seam that is already flat keeps its choice shown. */
const TYPES: SeamKind[] = ["turned", "fold"];
const pill = (isOn: boolean) => `rounded-md border px-2 py-0.5 font-medium ${isOn ? "border-accent bg-accent text-accent-ink" : "border-line hover:bg-surface-2"}`;

/**
 * A seam's type (D4, CLO's Sewing Line Type): Turned, or a fold angle with its strength and mode. Picking the fold gives the seam
 * its last fold, or a right angle at strength 10. UI only.
 */
export default function SeamTypeFields({ seam, onChange }: SeamTypeFieldsProps) {
  const t = useDictionary().folds;
  const kind = seam.kind ?? "turned", types = kind === "flat" ? [...TYPES, "flat" as const] : TYPES;
  return (
    <div className="space-y-1.5 border-t border-line pt-2">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t.seamType}>
        <span className="mr-1 text-ink-2">{t.seamType}</span>
        {types.map((each) => (
          <button key={each} type="button" aria-pressed={kind === each} className={pill(kind === each)}
            onClick={() => onChange(each === "fold" ? { kind: "fold", fold: seam.fold ?? DEFAULT_FOLD } : { kind: each === "turned" ? undefined : each, fold: seam.fold })}>
            {t.types[each]}
          </button>
        ))}
      </div>
      <p className="text-[11px] leading-snug text-ink-3">{t.typeNote[kind]}</p>
      {kind === "fold" && <FoldFields fold={seam.fold ?? DEFAULT_FOLD} onChange={(fold) => onChange({ kind: "fold", fold })} />}
    </div>
  );
}
