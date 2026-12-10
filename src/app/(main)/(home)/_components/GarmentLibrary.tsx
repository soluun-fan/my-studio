import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";
import DeelPlate from "./DeelPlate";
import Kicker from "./Kicker";
import OtherGarments from "./OtherGarments";

type GarmentLibraryProps = {
  text: Dictionary["homeCatalog"]["library"];
  draft: DeelDraft;
  deelLabels: Dictionary["deel"]["labels"];
  presetText: Dictionary["studio"]["presets"];
};

/** The collection: the deel as the one exhibited work, the other garments as an index below it. */
export default function GarmentLibrary({ text, draft, deelLabels, presetText }: GarmentLibraryProps) {
  return (
    <section id="library" aria-labelledby="library-title" className="scroll-mt-16">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Kicker>{text.kicker}</Kicker>
            <h2 id="library-title" className="mt-6 font-display text-[clamp(56px,9vw,150px)] leading-[0.85] font-light tracking-[-0.03em] text-ink">
              {text.title}
            </h2>
          </div>
          <p className="max-w-[42ch] text-[16px] leading-relaxed text-ink-2 lg:col-span-4 lg:col-start-9">{text.lead}</p>
        </div>
        <div className="mt-16">
          <DeelPlate text={text.deel} draft={draft} labels={deelLabels} />
        </div>
        <OtherGarments text={text} presetText={presetText} />
      </div>
    </section>
  );
}
