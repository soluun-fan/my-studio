import type { Dictionary } from "@/types/i18n";
import DeelReadingCard from "./DeelReadingCard";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";

type AiStudioProps = {
  text: Dictionary["homeCatalog"]["ai"];
  reading: Dictionary["homeFeatures"]["reading"];
  fields: Dictionary["deelFeature"]["fields"];
  ready: string;
};

export default function AiStudio({ text, reading, fields, ready }: AiStudioProps) {
  return (
    <section id="ai" aria-labelledby="ai-title" className="scroll-mt-16 bg-paper-2">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:items-center lg:py-28">
        <div className="lg:col-span-6">
          <Kicker>{text.kicker}</Kicker>
          <DisplayTitle id="ai-title" title={text.title} accent={text.titleAccent} stacked className="mt-6 text-[clamp(42px,5.4vw,88px)] leading-[0.94]" />
          <p className="mt-8 max-w-[44ch] text-[16px] leading-relaxed text-ink-2">{text.body}</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <DeelReadingCard text={reading} fields={fields} ready={ready} />
        </div>
      </div>
    </section>
  );
}
