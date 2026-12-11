import type { Metadata } from "next";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";
import { atelierFontClass } from "@/lib/fonts/atelierFonts";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import AiStudio from "./_components/AiStudio";
import AlkhanBand from "./_components/AlkhanBand";
import DeelHistory from "./_components/DeelHistory";
import AnatomySection from "./_components/AnatomySection";
import DesignShelf from "./_components/DesignShelf";
import HomeFooter from "./_components/HomeFooter";
import HomeNav from "./_components/HomeNav";
import MaterialGuide from "./_components/MaterialGuide";
import MeasureLab from "./_components/MeasureLab";
import PhotoHero from "./_components/PhotoHero";
import PlatformFlow from "./_components/PlatformFlow";
import SectionHee from "./_components/SectionHee";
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
        <AlkhanBand className="text-gold/70" />
        <SectionHee tone="paper" motif="ulzii" side="right">
          <PlatformFlow text={f.flow} status={f.status} />
        </SectionHee>
        <SectionHee tone="paper-2" motif="ugalz" side="left">
          <AiStudio text={t.homeCatalog.ai} photo={t.deelPhoto} />
        </SectionHee>
        <SectionHee tone="night" motif="ulzii" side="left">
          <MeasureLab
            action={action}
            text={t.homeStory.measure}
            checkText={t.deel.checks}
            guide={f.guide}
            hints={t.deelGenerator.measure.fields}
            soon={f.status.soon}
          />
        </SectionHee>
        <SectionHee tone="paper" motif="ugalz" side="left">
          <DeelHistory text={t.deelHistory} />
        </SectionHee>
        <SectionHee tone="paper-2" motif="ulzii" side="right">
          <AnatomySection text={t.homeStory.anatomy} shapes={shapes} openLabel={f.build.open} />
        </SectionHee>
        <AlkhanBand className="text-gold/60" />
        <SectionHee tone="paper" motif="ugalz" side="left">
          <MaterialGuide text={f.materials} status={f.status} />
        </SectionHee>
        <SectionHee tone="paper-2" motif="ulzii" side="left">
          <DesignShelf text={f.designs} soon={f.status.soon} shapes={shapes} />
        </SectionHee>
      </main>
      <HomeFooter text={t.home.footer} nav={t.home.nav} />
      <StickyAction label={action} />
    </div>
  );
}
