import { ArrowRight } from "lucide-react";
import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import AiReadingCard from "./AiReadingCard";
import PatternThumbnail from "./PatternThumbnail";
import PhotoPolaroid from "./PhotoPolaroid";
import SectionHeading from "./SectionHeading";

type PhotoToPatternProps = { text: Dictionary["home"]["photo"]; patternText: Dictionary["pattern"] };

/** The product vision, marked "coming soon": photo → AI reads the design → engine drafts the pattern. */
export default function PhotoToPattern({ text, patternText }: PhotoToPatternProps) {
  const visuals = [
    <PhotoPolaroid key="photo" caption={text.photoCaption} />,
    <AiReadingCard key="ai" features={text.features} />,
    <div key="pattern" className="cutting-mat mx-auto aspect-[4/3] w-[230px] -rotate-1 rounded-lg border border-line p-3 shadow-[0_16px_30px_-14px_rgb(16_24_40/0.35)]">
      <PatternThumbnail spec={STYLE_PRESETS[0].spec} label={text.steps[2].title} labels={patternText} />
    </div>,
  ];

  return (
    <section id="photo" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-20 sm:px-8">
      <div className="flex flex-col items-center">
        <span className="mb-4 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-[12px] font-semibold text-accent">{text.badge}</span>
        <SectionHeading title={text.title} lead={text.lead} align="center" />
      </div>

      <ol className="mt-16 grid items-start gap-14 md:grid-cols-3 md:gap-8">
        {text.steps.map((step, index) => (
          <li key={step.title} className="relative flex flex-col items-center text-center">
            <div className="flex h-[250px] items-center">{visuals[index]}</div>
            {index < text.steps.length - 1 && (
              <ArrowRight aria-hidden className="absolute top-[110px] -right-7 hidden size-6 text-accent md:block" />
            )}
            <h3 className="mt-6 text-[17px] font-semibold text-ink">
              <span className="mr-2 text-accent tabular-nums">{index + 1}.</span>
              {step.title}
            </h3>
            <p className="mt-2 max-w-[19rem] text-[14px] leading-relaxed text-ink-2">{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="mx-auto mt-12 max-w-[36rem] text-center text-[13px] text-ink-3">{text.note}</p>
    </section>
  );
}
