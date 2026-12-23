import { STYLE_PRESETS } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { ModelCardProps } from "./ModelCard";
import { modelColours } from "../_features/modelColours";
import ModelCard from "./ModelCard";

type ModelGridProps = { text: Dictionary["home"]["models"]; studioText: Dictionary["studio"] };

/**
 * The ready-made designs, right under the hero but a section of their own: the studio's presets and the experimental ruffle top, side by
 * side and still (a row that drifted by itself moved cards away while they were read or clicked; four fit a grid).
 */
export default function ModelGrid({ text, studioText }: ModelGridProps) {
  const { study } = text;
  const presets = STYLE_PRESETS.map(({ slug, spec }): ModelCardProps => {
    const { fit, neckline } = spec.style, { label } = studioText.presets[slug];
    const pieces = fillTemplate(studioText.status.pieces, { count: draftPattern(spec).pieces.length });
    const tag = `${studioText.fitNames[fit]} · ${studioText.necklineNames[neckline]} · ${pieces}`;
    return { slug, href: `/studio?model=${slug}&fabric=jersey&hex=${encodeURIComponent(modelColours[slug])}`, image: `/models/cutout/${slug}.webp`, imageAlt: label, title: label, tag, startLabel: text.start };
  });
  const ruffle: ModelCardProps = { slug: "ruffle", href: study.href, image: study.image, imageAlt: study.imageAlt, title: study.title, tag: study.tag, startLabel: text.open };
  return (
    <section id="models" data-section="models" className="scroll-mt-0 bg-paper py-20 text-ink-black sm:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <h2 id="models-title" className="border-b border-ink-black/15 pb-5 font-serif text-[34px] leading-[1.05] font-normal text-balance sm:text-[52px]">{text.title}</h2>
        <ul aria-labelledby="models-title" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-4">
          {[...presets, ruffle].map((card) => <ModelCard key={card.slug} {...card} />)}
        </ul>
      </div>
    </section>
  );
}
