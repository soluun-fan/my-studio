import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceState } from "@/types/layers";

type PieceStateChoiceProps = { state?: PieceState; onChange: (state: PieceState | undefined) => void };

/** Normal (no state), then CLO's Freeze and Deactivate; Solidify is not built yet and stays greyed. */
const CHOICES = [
  { id: "normal", state: undefined }, { id: "frozen", state: "frozen" }, { id: "off", state: "off" }, { id: "solid", state: undefined, isLater: true },
] as const;

/**
 * A piece's state while the garment drapes (plan D2): frozen it holds still where it is and other cloth still meets it; deactivated
 * it is not cloth at all. Hiding a piece is the Object Browser's display toggle, apart from this.
 */
export default function PieceStateChoice({ state, onChange }: PieceStateChoiceProps) {
  const p = useDictionary().properties;
  return (
    <div className="space-y-1">
      <p className="text-[12px] text-ink-2">{p.state}</p>
      <div role="radiogroup" aria-label={p.state} className="grid grid-cols-2 gap-1 text-[12px]">
        {CHOICES.map((choice) => {
          const isLater = "isLater" in choice, isOn = !isLater && choice.state === state;
          return (
            <button key={choice.id} type="button" role="radio" aria-checked={isOn} disabled={isLater} title={isLater ? p.stateLater : undefined}
              onClick={() => onChange(choice.state)}
              className={`rounded-md border border-line px-2 py-1 ${isOn ? "bg-accent text-accent-ink" : "text-ink hover:bg-surface-2"} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`}>
              {p.states[choice.id]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
