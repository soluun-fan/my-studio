import type { Dictionary } from "@/types/i18n";

type FoldControlsProps = {
  progress: number;
  max: number;
  text: Pick<Dictionary["home"]["hero"], "foldQuarter" | "foldHalf" | "foldWhole" | "unfold" | "dragHint" | "foldGroup">;
  onStep: (target: number) => void;
  onSlide: (value: number) => void;
};

/** Keyboard and screen-reader way to fold the hero cloth: three states and a slider. */
export default function FoldControls({ progress, max, text, onStep, onSlide }: FoldControlsProps) {
  const steps = [
    { value: 0, label: text.foldQuarter },
    { value: 1, label: text.foldHalf },
    { value: max, label: text.foldWhole },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 font-tech text-[12px] text-ink-2">
      <div role="group" aria-label={text.foldGroup} className="inline-flex rounded-full border border-line-strong p-0.5">
        {steps.map((step) => (
          <button
            key={step.value}
            type="button"
            aria-pressed={Math.abs(progress - step.value) < 0.02}
            onClick={() => onStep(step.value)}
            className="rounded-full px-3.5 py-1.5 transition aria-pressed:bg-ink aria-pressed:text-paper hover:text-ink"
          >
            {step.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-3">
        {text.unfold}
        <input
          type="range"
          min={0}
          max={max}
          step={0.01}
          value={progress}
          onChange={(event) => onSlide(Number(event.target.value))}
          className="w-36 accent-[var(--cloth)]"
        />
      </label>
      <span className="hidden text-ink-3 sm:inline">{text.dragHint}</span>
    </div>
  );
}
