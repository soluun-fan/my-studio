import type { Dictionary } from "@/types/i18n";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";
import PhotoPatternCard from "./PhotoPatternCard";
import PresetModelCards from "./PresetModelCards";

type AiStudioProps = {
  text: Dictionary["homeCatalog"]["ai"];
  photoText: Dictionary["photo"];
  presetText: Dictionary["studio"]["presets"];
};

/** The photo/description → pattern tool, now further down the page, with what it can read stated plainly. */
export default function AiStudio({ text, photoText, presetText }: AiStudioProps) {
  return (
    <section id="ai" aria-labelledby="ai-title" className="scroll-mt-16">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-5">
          <Kicker>{text.kicker}</Kicker>
          <DisplayTitle id="ai-title" title={text.title} accent={text.titleAccent} stacked className="mt-6 text-[clamp(44px,5.4vw,88px)] leading-[0.92]" />
          <p className="mt-6 max-w-[42ch] text-[16px] leading-relaxed text-ink-2">{text.body}</p>
          <p className="mt-10 font-tech text-[11px] tracking-[0.12em] text-ink-3 uppercase">{text.supportedTitle}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-display text-[26px] text-ink">
            {text.supported.map((kind) => (
              <li key={kind}>{kind}</li>
            ))}
          </ul>
          <p className="mt-4 border-l-2 border-gold pl-4 text-[14px] text-ink-2">{text.notSupported}</p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <PhotoPatternCard text={photoText} />
        </div>
        <div className="lg:col-span-12">
          <PresetModelCards title={text.modelsTitle} openLabel={text.openModel} presetText={presetText} />
        </div>
      </div>
    </section>
  );
}
