type DeelGuideStepsProps = { steps: readonly string[]; title?: string };

/** Numbered steps in big, friendly circles: one short sentence each. */
export default function DeelGuideSteps({ steps, title }: DeelGuideStepsProps) {
  return (
    <section>
      {title && <h3 className="mb-2 text-[14px] font-semibold text-ink">{title}</h3>}
      <ol className="space-y-2.5">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[12px] font-bold text-accent-ink">
              {index + 1}
            </span>
            <span className="text-[14px] leading-relaxed text-ink">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
