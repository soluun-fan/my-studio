import type { Metadata } from "next";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";
import { atelierFontClass } from "@/lib/fonts/atelierFonts";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import AiStudio from "./_components/AiStudio";
import AnatomySection from "./_components/AnatomySection";
import ClosingFold from "./_components/ClosingFold";
import DesignShelf from "./_components/DesignShelf";
import GarmentSpread from "./_components/GarmentSpread";
import HomeFooter from "./_components/HomeFooter";
import HomeNav from "./_components/HomeNav";
import MaterialGuide from "./_components/MaterialGuide";
import MeasureLab from "./_components/MeasureLab";
import PhotoHero from "./_components/PhotoHero";
import PlatformFlow from "./_components/PlatformFlow";
import StickyAction from "./_components/StickyAction";
import { deelShapes } from "./_features/deelShapes";

export async function generateMetadata(): Promise<Metadata> {
  const { title, description, ogLocale } = getDictionary(await getLocale()).home.meta;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Uran",
      locale: ogLocale,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/**
 * Landing: three deels in 3D, what Uran does (and what is still coming), photo → design, measurements, the real
 * pattern pieces, the fitting room, the deel's structure, materials, saved work, the collection and the way in.
 */
export default async function HomePage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const f = t.homeFeatures;
  const action = t.home.action;
  const draft = draftDeel(DEEL_DEMO_INPUT);
  const shapes = deelShapes(draft);

  return (
    <div className={`uran light atelier ${atelierFontClass} min-h-screen pb-20 font-sans text-ink sm:pb-0`}>
      <HomeNav text={t.home.nav} action={action} locale={locale} />
      <main>
        <PhotoHero hero={t.home.hero} action={action} />
        <PlatformFlow text={f.flow} status={f.status} />
        <AiStudio text={t.homeCatalog.ai} reading={f.reading} fields={t.deelFeature.fields} ready={f.status.ready} />
        <MeasureLab
          action={action}
          text={t.homeStory.measure}
          checkText={t.deel.checks}
          guide={f.guide}
          hints={t.deelGenerator.measure.fields}
          soon={f.status.soon}
        />
        <GarmentSpread text={t.homeStory.spread} shapes={shapes} points={draft.points} />
        <AnatomySection text={t.homeStory.anatomy} shapes={shapes} openLabel={f.build.open} />
        <MaterialGuide text={f.materials} status={f.status} />
        <DesignShelf text={f.designs} soon={f.status.soon} shapes={shapes} />
        <ClosingFold text={t.home.closing} action={action} shapes={shapes} foldLabel={t.homeStory.spread.foldLabel} />
      </main>
      <HomeFooter text={t.home.footer} nav={t.home.nav} />
      <StickyAction label={action} />
    </div>
  );
}
