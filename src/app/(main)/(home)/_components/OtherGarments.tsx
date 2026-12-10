import Image from "next/image";
import Link from "next/link";
import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";

type OtherGarmentsProps = {
  text: Dictionary["homeCatalog"]["library"];
  presetText: Dictionary["studio"]["presets"];
};

/** The non-Mongolian garments as a quiet index, not cards: the tee with its three 3D-rendered models, then the betas. */
export default function OtherGarments({ text, presetText }: OtherGarmentsProps) {
  const rows = [
    { key: "tee", href: "/studio", ...text.others.tee },
    { key: "studio", href: "/studio", ...text.others.studio },
    { key: "dress", href: "/dress", ...text.others.dress },
  ];
  return (
    <div className="mt-24">
      <h3 className="font-tech text-[11.5px] tracking-[0.12em] text-ink-2 uppercase">{text.othersTitle}</h3>
      <ul className="mt-5 border-t border-ink">
        {rows.map((row) => (
          <li key={row.key} className="grid gap-x-6 gap-y-4 border-b border-line py-7 md:grid-cols-12 md:items-center">
            <Link href={row.href} className="group font-display text-[clamp(30px,3vw,44px)] leading-none font-light text-ink md:col-span-4">
              <span className="transition group-hover:text-accent group-hover:italic">{row.name}</span>
            </Link>
            <p className="max-w-[44ch] text-[14.5px] leading-relaxed text-ink-2 md:col-span-4">{row.text}</p>
            <div className="flex items-center gap-3 md:col-span-4 md:justify-end">
              {row.key === "tee" &&
                STYLE_PRESETS.map((preset) => (
                  <Link key={preset.slug} href={`/studio?model=${preset.slug}`} title={presetText[preset.slug].label} className="block w-16 overflow-hidden border border-line bg-surface transition hover:border-ink sm:w-20">
                    <Image src={`/models/${preset.slug}.jpg`} alt={presetText[preset.slug].label} width={160} height={213} className="h-auto w-full" />
                  </Link>
                ))}
              <span className={`rounded-full border px-3 py-1 font-tech text-[11px] ${row.key === "tee" ? "border-ink text-ink" : "border-gold text-gold-ink"}`}>{row.status}</span>
              <Link href={row.href} aria-label={`${text.open}: ${row.name}`} className="text-[20px] text-ink transition hover:translate-x-0.5 hover:text-accent">
                →
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
