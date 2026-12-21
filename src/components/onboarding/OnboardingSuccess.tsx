import { Check } from "lucide-react";

type OnboardingSuccessProps = { title: string; note: string };

/** The quiet ending: a tick and a word of thanks, before the window goes away by itself. */
export default function OnboardingSuccess({ title, note }: OnboardingSuccessProps) {
  return (
    <div role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-2 bg-surface px-6 text-center opacity-100 transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none">
      <span className="mb-3 grid size-14 place-items-center rounded-full bg-accent text-accent-ink transition-transform delay-75 duration-500 ease-out starting:scale-50 motion-reduce:transition-none">
        <Check className="size-7" strokeWidth={2.5} aria-hidden />
      </span>
      <p className="text-[26px] font-semibold tracking-[-0.025em] text-ink">{title}</p>
      <p className="text-[14px] text-ink-2">{note}</p>
    </div>
  );
}
