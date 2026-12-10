import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import FeatureGrid from "./_components/FeatureGrid";
import HomeCta from "./_components/HomeCta";
import HomeFooter from "./_components/HomeFooter";
import HomeHero from "./_components/HomeHero";
import HomeNav from "./_components/HomeNav";
import HowItWorks from "./_components/HowItWorks";
import RulerStrip from "./_components/illustrations/RulerStrip";
import ModelGrid from "./_components/ModelGrid";
import StarfieldBackground from "./_components/StarfieldBackground";

export async function generateMetadata(): Promise<Metadata> {
  return getDictionary(await getLocale()).home.meta;
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <div className="uran isolate min-h-screen bg-black font-sans text-ink">
      <StarfieldBackground />
      <HomeNav text={t.home.nav} locale={locale} />
      <main>
        <HomeHero text={t.home.hero} measurementLabels={t.studio.measurements} patternText={t.pattern} photoText={t.photo} presetText={t.studio.presets} />
        <RulerStrip />
        <FeatureGrid text={t.home.features} />
        <ModelGrid text={t.home.models} studioText={t.studio} deelText={t.deel.card} />
        <HowItWorks text={t.home.how} />
        <HomeCta text={t.home.cta} presetText={t.studio.presets} />
      </main>
      <HomeFooter text={t.home.footer} />
    </div>
  );
}
