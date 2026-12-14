import { AVATAR } from "@/lib/constants";

type AvatarDialSliderProps = { id: string; label: string; value: number; less: string; more: string; usual: string; onChange: (value: number) => void };

/** One proportion dial, −100 … +100 around the usual figure (0); the reading resets it to usual. */
export default function AvatarDialSlider({ id, label, value, less, more, usual, onChange }: AvatarDialSliderProps) {
  const shown = Math.round(value * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink">{label}</label>
        <button type="button" onClick={() => onChange(0)} disabled={shown === 0} aria-label={`${usual}: ${label}`} className="min-w-12 rounded-md px-1.5 py-0.5 text-right text-[13px] font-semibold tabular-nums text-ink enabled:hover:bg-surface-2 disabled:text-ink-3">
          {shown === 0 ? usual : `${shown > 0 ? "+" : ""}${shown}`}
        </button>
      </div>
      <input id={id} type="range" min={AVATAR.dial.min} max={AVATAR.dial.max} step={AVATAR.dial.step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="h-2 w-full cursor-pointer accent-accent" />
      <div className="mt-1 flex justify-between text-[12px] text-ink-3"><span>{less}</span><span>{more}</span></div>
    </div>
  );
}
