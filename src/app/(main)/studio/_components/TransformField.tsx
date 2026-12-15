import { useState } from "react";

type TransformFieldProps = { label: string; value: number; step: number; min?: number; max?: number; onChange: (next: number) => void };

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * A number typed in exactly (CLO's numeric transform): applied as it is typed or stepped when it is a number within its limits
 * (a typing burst is one undo step); leaving the field shows the piece's value again.
 */
export default function TransformField({ label, value, step, min = -500, max = 500, onChange }: TransformFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const type = (text: string) => {
    setDraft(text);
    const next = Number(text);
    if (text.trim() !== "" && Number.isFinite(next) && next >= min && next <= max) onChange(round(next));
  };
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-[10.5px] text-ink/70">{label}</span>
      <input
        type="number" inputMode="decimal" step={step} min={min} max={max}
        value={draft ?? String(round(value))}
        onChange={(event) => type(event.target.value)}
        onBlur={() => setDraft(null)}
        className="w-full rounded border border-line bg-surface-2 px-1.5 py-1 tabular-nums"
      />
    </label>
  );
}
