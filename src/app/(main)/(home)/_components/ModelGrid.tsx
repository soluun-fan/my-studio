import { STYLE_PRESETS } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { Dictionary } from "@/types/i18n";
import type { ModelCardProps } from "./ModelCard";
import { garmentDesigns } from "../_features/garmentDesigns";
import { modelColours } from "../_features/modelColours";
import ModelCard from "./ModelCard";

/** The greys the figures stand on, in turn. */
const GROUNDS = ["bg-fog", "bg-[#e6e6e6]", "bg-[#bdbdbd]"];

type Design = Omit<ModelCardProps, "ground">;
type ModelGridProps = { text: Dictionary["home"]["models"]; studioText: Dictionary["studio"] };

/**
 * The ready-made designs, right under the hero but a section of their own: a jacket (a double-width card, so seven fill the rows), dress, vest and trousers, then the
 * studio's tee presets and the experimental ruffle top, still. The first preset is the hero's figure (and opens from there), so it is not shown a second time.
 */
export default function ModelGrid({ text, studioText }: ModelGridProps) {
  const { study } = text;
  const presets = STYLE_PRESETS.slice(1).map(({ slug, spec }): Design => {
    const { fit, neckline } = spec.style, { label } = studioText.presets[slug];
    const pieces = fillTemplate(studioText.status.pieces, { count: draftPattern(spec).pieces.length });
    const tag = `${studioText.fitNames[fit]} · ${studioText.necklineNames[neckline]} · ${pieces}`;
    return { slug, href: `/studio?model=${slug}&fabric=jersey&hex=${encodeURIComponent(modelColours[slug])}`, image: `/models/cutout/${slug}.webp`, imageAlt: label, title: label, tag, startLabel: text.start };
  });
  const garments = garmentDesigns.map(({ kind, spec, look }): Design => {
    const title = studioText.customize.kinds[kind];
    const tag = fillTemplate(studioText.status.pieces, { count: draftPattern(spec).pieces.length });
    return { slug: kind, href: studioSpecHref(spec, look), image: `/models/cutout/${kind}.webp`, imageAlt: title, title, tag, startLabel: text.start };
  });
  const ruffle: Design = { slug: "ruffle", href: study.href, image: study.image, imageAlt: study.imageAlt, title: study.title, tag: study.tag, startLabel: text.open };
  return (
    <section id="models" data-section="models" className="scroll-mt-0 bg-white py-20 text-onyx sm:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <h2 id="models-title" className="max-w-4xl font-serif text-[clamp(44px,7vw,104px)] leading-[0.95] font-medium tracking-[-0.025em] text-balance">{text.title}</h2>
        <ul aria-labelledby="models-title" className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {[...garments, ...presets, ruffle].map((card, index) => <ModelCard key={card.slug} {...card} ground={GROUNDS[index % GROUNDS.length]} />)}
        </ul>
      </div>
    </section>
  );
}
