type DeelStepperProps = { labels: string[]; current: number; reachable: number; onPick: (step: number) => void };

/** The four steps across the top; steps already reached can be revisited. */
export default function DeelStepper({ labels, current, reachable, onPick }: DeelStepperProps) {
  return (
    <ol className="grid grid-cols-4 gap-2">
      {labels.map((label, index) => {
        const state = index === current ? "current" : index < current ? "done" : "later";
        return (
          <li key={label}>
            <button
              type="button"
              disabled={index > reachable}
              aria-current={index === current ? "step" : undefined}
              onClick={() => onPick(index)}
              data-state={state}
              className="w-full border-t-2 pt-3 text-left transition disabled:cursor-default data-[state=current]:border-gold data-[state=done]:border-ink data-[state=later]:border-line"
            >
              <span className="block font-tech text-[11px] tracking-[0.12em] text-ink-3">0{index + 1}</span>
              <span className="block text-[14px] font-medium text-ink sm:text-[15px]">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
