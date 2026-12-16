import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { StylePreset } from "@/types/pattern";

type ModelCardProps = {
  preset: StylePreset;
  text: { label: string; description: string };
  category: string;
  /** "Start with …", this model's own link text. */
  startLabel: string;
  studioText: Pick<Dictionary["studio"], "fitNames" | "necklineNames" | "status">;
};

/**
 * One ready-made model as a lookbook page: the model sewn on the 3D dress form (rendered from the studio and saved in
 * `public/models/<slug>.jpg`; re-make it when the 3D or the model changes), then a short caption below.
 */
export default function ModelCard({ preset, text, category, startLabel, studioText }: ModelCardProps) {
  const { fit, neckline } = preset.spec.style;
  const pieces = fillTemplate(studioText.status.pieces, { count: draftPattern(preset.spec).pieces.length });

  return (
    <Link href={`/studio?model=${preset.slug}`} data-cta={`models-${preset.slug}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#ecebe6]">
        <Image
          src={`/models/${preset.slug}.jpg`}
          alt={text.label}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-[1400ms] ease-out group-hover:scale-[1.04]"
        />
      </div>
      <p className="mt-5 text-[12px] font-semibold tracking-[0.22em] text-ink-black/70 uppercase">
        {category} · {studioText.fitNames[fit]} · {studioText.necklineNames[neckline]} · {pieces}
      </p>
      <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink-black">{text.label}</h3>
      <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-ink-black/60">{text.description}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 border-b border-ink-black/25 pb-0.5 text-[13px] font-medium text-ink-black transition group-hover:border-burgundy group-hover:text-burgundy">
        {startLabel}
        <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}
