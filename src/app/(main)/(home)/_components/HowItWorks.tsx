import type { Dictionary } from "@/types/i18n";
import ScissorsIcon from "./illustrations/ScissorsIcon";
import Sticker from "./illustrations/Sticker";
import TapeMeasureIcon from "./illustrations/TapeMeasureIcon";
import TeeIcon from "./illustrations/TeeIcon";
import SectionHeading from "./SectionHeading";

const ICONS = [TeeIcon, TapeMeasureIcon, ScissorsIcon];
const TILTS = ["-rotate-6", "rotate-3", "-rotate-3"];

export default function HowItWorks({ text }: { text: Dictionary["home"]["how"] }) {
  return (
    <section id="how" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-20 sm:px-8">
      <SectionHeading title={text.title} lead={text.lead} align="center" />
      <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
        <span aria-hidden className="absolute top-14 right-[16%] left-[16%] hidden border-t-2 border-dashed border-line-strong md:block" />
        {text.steps.map((step, index) => {
          const Icon = ICONS[index] ?? TeeIcon;
          return (
            <li key={step.title} className="relative flex flex-col items-center text-center">
              <span className="relative flex size-28 items-center justify-center rounded-full border-2 border-dashed border-line-strong bg-surface/60 backdrop-blur">
                <Sticker className={TILTS[index]}>
                  <Icon className="size-16" />
                </Sticker>
                <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full border-2 border-app bg-accent text-[12px] font-bold text-accent-ink tabular-nums">
                  {index + 1}
                </span>
              </span>
              <h3 className="mt-5 text-[17px] font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 max-w-[19rem] text-[14px] leading-relaxed text-ink-2">{step.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
