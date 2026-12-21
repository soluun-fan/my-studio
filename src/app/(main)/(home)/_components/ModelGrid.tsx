import { STYLE_PRESETS } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { ModelCardProps } from "./ModelCard";
import { modelColours } from "../_features/modelColours";
import ModelRow from "./ModelRow";

type ModelGridProps = { text: Dictionary["home"]["models"]; studioText: Dictionary["studio"] };

/** The ready-made designs, right under the hero but a section of their own: the studio's presets and the construction study in one endless row. */
export default function ModelGrid({ text, studioText }: ModelGridProps) {
  const { study } = text;
  const presets = STYLE_PRESETS.map(({ slug, spec }): ModelCardProps => {
    const { fit, neckline } = spec.style, { label } = studioText.presets[slug];
    const pieces = fillTemplate(studioText.status.pieces, { count: draftPattern(spec).pieces.length });
    const tag = `${studioText.fitNames[fit]} · ${studioText.necklineNames[neckline]} · ${pieces}`;
    return { slug, href: `/studio?model=${slug}&fabric=jersey&hex=${encodeURIComponent(modelColours[slug])}`, image: `/models/cutout/${slug}.webp`, imageAlt: label, title: label, tag, startLabel: text.startWith[slug] };
  });
  const ruffle: ModelCardProps = { slug: "ruffle", href: study.href, image: study.image, imageAlt: study.imageAlt, title: study.title, tag: study.tag, startLabel: text.open };
  return (
    <section id="models" data-section="models" className="scroll-mt-0 overflow-hidden bg-paper py-20 text-ink-black sm:py-28">
      <ModelRow title={text.title} text={text} cards={[...presets, ruffle]} />
    </section>
  );
}
