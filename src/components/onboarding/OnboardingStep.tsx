import OptionCard from "./OptionCard";

type OnboardingStepProps<Choice extends string> = {
  name: string; question: string; choices: readonly Choice[]; labels: Record<Choice, string>; iconOf: (choice: Choice) => React.ReactNode;
  value: Choice | null; onChange: (choice: Choice) => void; other: string; onOther: (words: string) => void; otherLabel: string;
  /** The question on screen; the other one waits to its left or right, out of reach. */ isShown: boolean; side: "left" | "right";
  isTwoColumns?: boolean;
};

/** One question on its own. Both share one place in the window, so it keeps its size while one slides out and the other in. */
export default function OnboardingStep<Choice extends string>({ name, question, choices, labels, iconOf, value, onChange, other, onOther, otherLabel, isShown, side, isTwoColumns }: OnboardingStepProps<Choice>) {
  const hidden = `invisible opacity-0 ${side === "left" ? "-translate-x-10" : "translate-x-10"}`;
  return (
    <fieldset
      inert={!isShown} aria-labelledby={`onboarding-${name}`}
      className={`col-start-1 row-start-1 min-w-0 transition-[opacity,translate,visibility] duration-300 ease-out motion-reduce:transition-none ${isShown ? "delay-75" : hidden}`}
    >
      <h2 id={`onboarding-${name}`} tabIndex={-1} className="text-[26px] leading-[1.15] font-semibold tracking-[-0.025em] text-balance text-ink outline-none sm:text-[32px]">{question}</h2>
      <div className={`mt-6 grid gap-2 ${isTwoColumns ? "grid-cols-2" : ""}`}>
        {choices.map((choice) => (
          <OptionCard
            key={choice} name={name} value={choice} label={labels[choice]} icon={iconOf(choice)} isPicked={value === choice} onPick={() => onChange(choice)}
            isHalf={isTwoColumns && choice !== "other"} className={isTwoColumns && choice === "other" ? "col-span-2" : ""}
          />
        ))}
      </div>
      {value === "other" && (
        <input
          type="text" value={other} maxLength={80} onChange={(event) => onOther(event.target.value)} aria-label={otherLabel} placeholder={otherLabel}
          className="mt-2 h-12 w-full rounded-xl border border-line bg-transparent px-4 text-[16px] text-ink transition outline-none placeholder:text-ink-3 focus:border-accent sm:text-[14px]"
        />
      )}
    </fieldset>
  );
}
