type OnboardingProgressProps = { step: number; count: number; label: string };

/** "01 / 02" with a hairline for each question, filled as they are reached. */
export default function OnboardingProgress({ step, count, label }: OnboardingProgressProps) {
  const digits = (value: number) => String(value).padStart(2, "0");
  return (
    <div role="img" aria-label={label} className="flex items-center gap-4">
      <span className="text-[12px] font-medium tracking-[0.08em] tabular-nums text-ink-3"><span className="text-ink">{digits(step + 1)}</span> / {digits(count)}</span>
      <span className="flex flex-1 gap-1.5">
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className="h-0.5 flex-1 overflow-hidden rounded-full bg-surface-3">
            <span className={`block h-full origin-left rounded-full bg-accent transition-transform duration-500 ease-out motion-reduce:transition-none ${index <= step ? "scale-x-100" : "scale-x-0"}`} />
          </span>
        ))}
      </span>
    </div>
  );
}
