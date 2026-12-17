import { useDictionary } from "@/lib/i18n/useDictionary";

type PieceDressedLastFieldProps = { isOn: boolean; onChange: (isOn: boolean) => void };

/** A drawn piece dressed over the garment once the rest is finished (`FreePiece.dressedLast`), as CLO dresses an outer layer. */
export default function PieceDressedLastField({ isOn, onChange }: PieceDressedLastFieldProps) {
  const p = useDictionary().properties;
  return (
    <label title={p.dressedLastHint} className="flex items-center gap-2 text-[12px] text-ink-2">
      <input type="checkbox" checked={isOn} onChange={(event) => onChange(event.target.checked)} className="accent-[var(--accent)]" />
      <span className={isOn ? "font-semibold text-accent-strong" : undefined}>{p.dressedLast}</span>
    </label>
  );
}
