import type { Dictionary } from "@/types/i18n";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";

/** How Uran works, as five columns divided by fold lines (a real sequence, so the steps are numbered). */
export default function CraftSteps({ text }: { text: Dictionary["homeCatalog"]["craft"] }) {
  return (
    <section aria-labelledby="craft-title" className="border-t border-line bg-paper-2">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-24">
        <Kicker>{text.kicker}</Kicker>
        <DisplayTitle id="craft-title" title={text.title} accent={text.titleAccent} className="mt-6 max-w-[16ch] text-[clamp(40px,5vw,80px)] leading-[0.95]" />
        <ol className="mt-14 grid border-t border-ink sm:grid-cols-2 lg:grid-cols-5">
          {text.steps.map((step, index) => (
            <li key={step.title} className="border-b border-line py-7 sm:pr-6 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0">
              <span className="font-display text-[64px] leading-none font-light text-gold tabular-nums">{index + 1}</span>
              <h3 className="mt-4 text-[17px] font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
