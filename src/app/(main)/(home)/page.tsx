import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import HomeFooter from "./_components/HomeFooter";
import HomeHero from "./_components/HomeHero";
import HomeNav from "./_components/HomeNav";
import HomeStudios from "./_components/HomeStudios";
import HowItWorks from "./_components/HowItWorks";
import ModelGrid from "./_components/ModelGrid";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = getDictionary(await getLocale()).home;
  return { title: meta.title, description: meta.description };
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <div className="uran light min-h-screen bg-app font-sans text-ink">
      <HomeNav text={t.home.nav} locale={locale} />
      <main>
        <HomeHero text={t.home.hero} patternText={t.pattern} />
        <HomeStudios text={t.home.studios} />
        <ModelGrid text={t.home.models} presets={t.studio.presets} patternText={t.pattern} />
        <HowItWorks text={t.home.how} />
      </main>
      <HomeFooter text={t.home.footer} />
    </div>
  );
}
