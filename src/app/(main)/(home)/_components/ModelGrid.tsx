import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import SectionHeading from "./SectionHeading";
import DeelModelCard from "./DeelModelCard";
import ModelCard from "./ModelCard";

type ModelGridProps = {
  text: Dictionary["home"]["models"];
  studioText: Dictionary["studio"];
  deelText: Dictionary["deel"]["card"];
};

/** "Start from a model" section: a grid of ready-made model cards (3D pictures of each model). */
export default function ModelGrid({ text, studioText, deelText }: ModelGridProps) {
  return (
    <section id="models" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-20 sm:px-8">
      <SectionHeading title={text.title} lead={text.lead} />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DeelModelCard text={deelText} openLabel={text.open} />
        {STYLE_PRESETS.map((preset) => (
          <ModelCard
            key={preset.slug}
            preset={preset}
            text={studioText.presets[preset.slug]}
            openLabel={text.open}
            studioText={studioText}
          />
        ))}
      </div>
    </section>
  );
}
