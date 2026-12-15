import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import HomeCta from "./_components/HomeCta";
import HomeFooter from "./_components/HomeFooter";
import HomeNav from "./_components/HomeNav";
import HowItWorks from "./_components/HowItWorks";
import LandingHero from "./_components/LandingHero";
import ModelGrid from "./_components/ModelGrid";
import ShowcaseSection from "./_components/ShowcaseSection";

export async function generateMetadata(): Promise<Metadata> {
  return getDictionary(await getLocale()).home.meta;
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <div className="uran isolate min-h-screen bg-black font-sans text-ink">
      <HomeNav text={t.home.nav} locale={locale} />
      <main>
        <LandingHero text={t.home.landing.hero} />
        <ShowcaseSection text={t.home.landing.showcase} />
        <HowItWorks text={t.home.how} photoText={t.photo} presetText={t.studio.presets} patternText={t.pattern} />
        <ModelGrid text={t.home.models} studioText={t.studio} />
        <HomeCta text={t.home.cta} />
      </main>
      <HomeFooter text={t.home.footer} />
    </div>
  );
}
