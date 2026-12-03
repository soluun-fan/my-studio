import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import PatternLibrary from "./_components/PatternLibrary";
import FeatureGrid from "./_components/FeatureGrid";
import HomeCta from "./_components/HomeCta";
import HomeFaq from "./_components/HomeFaq";
import HomeFooter from "./_components/HomeFooter";
import HomeHero from "./_components/HomeHero";
import HomeNav from "./_components/HomeNav";
import HomeStudios from "./_components/HomeStudios";
import HowItWorks from "./_components/HowItWorks";
import RulerStrip from "./_components/illustrations/RulerStrip";
import ModelGrid from "./_components/ModelGrid";
import PhotoToPattern from "./_components/PhotoToPattern";

export async function generateMetadata(): Promise<Metadata> {
  return getDictionary(await getLocale()).home.meta;
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <div className="uran light min-h-screen bg-app font-sans text-ink">
      <HomeNav text={t.home.nav} locale={locale} />
      <main>
        <HomeHero text={t.home.hero} measurementLabels={t.studio.measurements} patternText={t.pattern} />
        <RulerStrip />
        <PhotoToPattern text={t.home.photo} patternText={t.pattern} />
        <FeatureGrid text={t.home.features} />
        <ModelGrid text={t.home.models} presets={t.studio.presets} patternText={t.pattern} />
        <HowItWorks text={t.home.how} />
        <HomeStudios text={t.home.studios} />
        <PatternLibrary embedded text={t.workbench} locale={locale} />
        <HomeFaq text={t.home.faq} />
        <HomeCta text={t.home.cta} />
      </main>
      <HomeFooter text={t.home.footer} />
    </div>
  );
}
