type HowStepTextProps = { step: { tag: string; title: string; text: string } };

/** The words of one "How Uran works" step, set for the ivory section: burgundy tag, ink title, quiet text. */
export default function HowStepText({ step }: HowStepTextProps) {
  return (
    <div>
      <p className="text-[11.5px] font-semibold tracking-[0.24em] text-burgundy uppercase">{step.tag}</p>
      <h3 className="mt-4 text-[26px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink-black sm:text-[32px]">{step.title}</h3>
      <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-ink-black/60">{step.text}</p>
    </div>
  );
}
