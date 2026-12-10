import Image from "next/image";
import Link from "next/link";
import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";

type PresetModelCardsProps = {
  title: string;
  openLabel: string;
  presetText: Dictionary["studio"]["presets"];
};

/** The ready-made tee models as large picture cards: the 3D render is the card, the name and a line under it, the studio one click away. */
export default function PresetModelCards({ title, openLabel, presetText }: PresetModelCardsProps) {
  return (
    <div className="mt-16 lg:mt-24">
      <h3 className="font-tech text-[11.5px] tracking-[0.12em] text-ink-2 uppercase">{title}</h3>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {STYLE_PRESETS.map((preset, index) => (
          <li key={preset.slug}>
            <Link
              href={`/studio?model=${preset.slug}`}
              className="group block h-full overflow-hidden border border-line bg-surface transition hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_18px_40px_-24px_rgba(20,16,10,0.45)]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-2">
                <Image
                  src={`/models/${preset.slug}.jpg`}
                  alt={presetText[preset.slug].label}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                  className="object-contain transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute top-4 left-4 font-tech text-[11px] tracking-[0.12em] text-ink-3">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="flex items-end justify-between gap-4 border-t border-line px-5 py-5">
                <div>
                  <p className="font-display text-[clamp(24px,2.2vw,32px)] leading-tight text-ink transition group-hover:text-accent">
                    {presetText[preset.slug].label}
                  </p>
                  <p className="mt-2 max-w-[36ch] text-[14px] leading-relaxed text-ink-2">{presetText[preset.slug].description}</p>
                </div>
                <span aria-hidden className="shrink-0 text-[22px] text-ink transition group-hover:translate-x-1 group-hover:text-accent">
                  →
                </span>
              </div>
              <span className="sr-only">{openLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
