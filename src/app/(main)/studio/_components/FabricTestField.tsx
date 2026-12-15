import { useId } from "react";

type FabricTestFieldProps = { label: string; howTo: string; value: string; isInvalid: boolean; onChange: (value: string) => void };

/** One measured value of a custom fabric: a number box with its name, and how the test is done underneath. */
export default function FabricTestField({ label, howTo, value, isInvalid, onChange }: FabricTestFieldProps) {
  const id = useId();
  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between gap-2 text-[12px]">
        <label htmlFor={id} className="text-ink-2">{label}</label>
        <input id={id} type="text" inputMode="decimal" autoComplete="off" value={value} aria-invalid={isInvalid} aria-describedby={`${id}-how`}
          onChange={(event) => onChange(event.target.value)}
          className={`w-20 rounded border bg-surface-2 px-1.5 py-0.5 text-right tabular-nums text-ink ${isInvalid ? "border-[var(--bad)]" : "border-line"}`} />
      </div>
      <p id={`${id}-how`} className="text-[11px] leading-snug text-ink-3">{howTo}</p>
    </div>
  );
}
