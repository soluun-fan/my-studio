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
  openLabel: string;
  studioText: Pick<Dictionary["studio"], "fitNames" | "necklineNames" | "status">;
};

/**
 * One ready-made model: inset picture of the model sewn on the 3D dress form (rendered from the studio and saved in
 * `public/models/<slug>.jpg`; re-make it when the 3D or the model changes), name, description, chips, open link.
 */
export default function ModelCard({ preset, text, openLabel, studioText }: ModelCardProps) {
  const pattern = draftPattern(preset.spec);
  const { fit, neckline } = preset.spec.style;
  const chips = [
    studioText.fitNames[fit],
    studioText.necklineNames[neckline],
    fillTemplate(studioText.status.pieces, { count: pattern.pieces.length }),
  ];

  return (
    <Link
      href={`/studio?model=${preset.slug}`}
      className="group flex flex-col rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="aspect-[3/4] overflow-hidden rounded-xl border border-line bg-surface-2">
        <Image
          src={`/models/${preset.slug}.jpg`}
          alt={text.label}
          width={540}
          height={720}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1.5">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{text.label}</h3>
        <p className="mt-1 flex-1 text-[13px] leading-relaxed text-ink-2">{text.description}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <ul className="flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <li key={chip} className="rounded-full border border-line px-2.5 py-0.5 text-[11.5px] font-medium text-ink-2">
                {chip}
              </li>
            ))}
          </ul>
          <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-accent-strong">
            {openLabel}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
