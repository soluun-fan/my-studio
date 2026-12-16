import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceState } from "@/types/layers";

type PieceStateChoiceProps = { state?: PieceState; onChange: (state: PieceState | undefined) => void };

/** Normal (no state), then CLO's Freeze, Deactivate and Solidify. */
const CHOICES = [
  { id: "normal", state: undefined }, { id: "frozen", state: "frozen" }, { id: "off", state: "off" }, { id: "solid", state: "solid" },
] as const;

/**
 * A piece's state while the garment drapes (plan D2): frozen it holds still where it is and other cloth still meets it; deactivated
 * it is not cloth at all; solid it moves as one body, keeping the shape it had when it was made solid. Hiding a piece is the Object Browser's display toggle, apart from this.
 */
export default function PieceStateChoice({ state, onChange }: PieceStateChoiceProps) {
  const p = useDictionary().properties;
  return (
    <div className="space-y-1">
      <p className="text-[12px] text-ink-2">{p.state}</p>
      <div role="radiogroup" aria-label={p.state} className="grid grid-cols-2 gap-1 text-[12px]">
        {CHOICES.map((choice) => {
          const isOn = choice.state === state;
          return (
            <button key={choice.id} type="button" role="radio" aria-checked={isOn}
              onClick={() => onChange(choice.state)}
              className={`rounded-md border border-line px-2 py-1 ${isOn ? "bg-accent text-accent-ink" : "text-ink hover:bg-surface-2"}`}>
              {p.states[choice.id]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
