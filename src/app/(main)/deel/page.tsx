import type { Metadata } from "next";
import { atelierFontClass } from "@/lib/fonts/atelierFonts";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import DeelGenerator from "./_components/DeelGenerator";
import DeelHeader from "./_components/DeelHeader";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = getDictionary(await getLocale()).deelGenerator;
  return { title: meta.title, description: meta.description };
}

/** /deel: the deel pattern generator (photo → measurements → true-size pattern → print). */
export default async function DeelPage() {
  const locale = await getLocale();
  const { deelGenerator, deelFeature, deelSheet, deel } = getDictionary(locale);

  return (
    <div className={`uran light atelier ${atelierFontClass} min-h-screen font-sans text-ink`}>
      <DeelHeader locale={locale} label={deelGenerator.eyebrow} />
      <main className="mx-auto max-w-[1200px] px-4 pt-10 pb-24 sm:px-8 sm:pt-14">
        <p className="font-tech text-[11.5px] tracking-[0.14em] text-ink-3 uppercase">{deelGenerator.eyebrow}</p>
        <h1 className="mt-3 max-w-[18ch] font-display text-[clamp(40px,5.4vw,76px)] leading-[0.95] font-light tracking-[-0.02em] text-ink">
          {deelGenerator.title}
        </h1>
        <p className="mt-4 max-w-[62ch] text-[16px] leading-relaxed text-ink-2">{deelGenerator.lead}</p>
        <div className="mt-10">
          <DeelGenerator text={{ deelGenerator, deelFeature, deelSheet, deel }} />
        </div>
      </main>
    </div>
  );
}
