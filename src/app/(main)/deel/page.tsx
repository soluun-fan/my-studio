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
export default async function DeelPage({ searchParams }: { searchParams: Promise<{ photo?: string }> }) {
  const { photo } = await searchParams;
  const locale = await getLocale();
  const { deelGenerator, deelFeature, deelSheet, deel } = getDictionary(locale);

  return (
    <div className={`uran light atelier ${atelierFontClass} min-h-screen font-sans text-ink`}>
      <DeelHeader locale={locale} label={deelGenerator.eyebrow} />
      <main className="mx-auto max-w-[1440px] px-4 pt-8 pb-24 sm:px-8">
        <h1 className="font-display text-[clamp(30px,3.2vw,44px)] leading-tight font-light tracking-[-0.01em] text-ink">{deelGenerator.title}</h1>
        <p className="mt-1 text-[15px] text-ink-2">{deelGenerator.lead}</p>
        <div className="mt-8">
          <DeelGenerator text={{ deelGenerator, deelFeature, deelSheet, deel }} photoFromHome={photo === "home"} />
        </div>
      </main>
    </div>
  );
}
