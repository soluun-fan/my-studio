type HowStepTextProps = { step: { tag: string; title: string; text: string } };

/** The words of one "How Uran works" step, set for the ivory section: burgundy tag, serif ink title, quiet text. */
export default function HowStepText({ step }: HowStepTextProps) {
  return (
    <div>
      <p className="text-[11px] font-medium tracking-[0.28em] text-burgundy uppercase">{step.tag}</p>
      <h3 className="mt-4 font-serif text-[32px] leading-[1.05] font-normal text-balance text-ink-black sm:text-[40px]">{step.title}</h3>
      <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-ink-black/60">{step.text}</p>
    </div>
  );
}
