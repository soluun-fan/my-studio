import { Play, RotateCcw, Square } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type SimulateToggleProps = { isOn: boolean; onStart: () => void; onStop: () => void };

const button = "flex h-10 items-center gap-2 rounded-md border px-4 text-[13px] font-semibold backdrop-blur transition";

/** Starts the live cloth: the garment is sewn before your eyes and can then be pulled. While it runs: sew again, or stop. */
export default function SimulateToggle({ isOn, onStart, onStop }: SimulateToggleProps) {
  const t = useDictionary().studio.viewer;
  return (
    <div className="absolute right-3 bottom-14 z-10 flex gap-2">
      {isOn && (
        <button type="button" onClick={onStart} className={`${button} border-line bg-surface/90 text-ink hover:bg-surface-2`}>
          <RotateCcw className="size-4" aria-hidden />
          {t.sewAgain}
        </button>
      )}
      <button type="button" onClick={isOn ? onStop : onStart} aria-pressed={isOn} className={`${button} ${isOn ? "border-line bg-surface/90 text-ink hover:bg-surface-2" : "border-accent bg-accent text-accent-ink hover:opacity-90"}`}>
        {isOn ? <Square className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        {isOn ? t.stopSimulation : t.simulate}
      </button>
    </div>
  );
}
