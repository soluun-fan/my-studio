import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import SectionHeading from "./SectionHeading";
import ModelCard from "./ModelCard";

type ModelGridProps = {
  text: Dictionary["home"]["models"];
  presets: Dictionary["studio"]["presets"];
  patternText: Dictionary["pattern"];
};

export default function ModelGrid({ text, presets, patternText }: ModelGridProps) {
  return (
    <section id="models" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-20 sm:px-8">
      <SectionHeading title={text.title} lead={text.lead} />
      <div className="mt-6 rounded-lg border border-line bg-surface px-5 py-4">
        <p className="text-[14px] font-semibold text-ink">{text.freeTitle}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{text.freeText}</p>
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {STYLE_PRESETS.map((preset) => (
          <ModelCard key={preset.slug} preset={preset} text={presets[preset.slug]} openLabel={text.open} patternText={patternText} />
        ))}
      </div>
    </section>
  );
}
