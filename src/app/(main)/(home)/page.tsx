import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { SITE } from "@/config/site";
import { STYLE_PRESETS } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import HomeCta from "./_components/HomeCta";
import HomeFooter from "./_components/HomeFooter";
import HomeNav from "./_components/HomeNav";
import HowItWorks from "./_components/HowItWorks";
import LandingHero from "./_components/LandingHero";
import ModelGrid from "./_components/ModelGrid";
import ShowcaseSection from "./_components/ShowcaseSection";
import DressWaitlist from "./_components/DressWaitlist";
import HomeFaq from "./_components/HomeFaq";
import HomeTracking from "./_components/HomeTracking";
import StickyCta from "./_components/StickyCta";
import UranMadeGallery from "./_components/UranMadeGallery";

/**
 * The serif of the page's headings (a classic tailoring house look); Cyrillic for Mongolian. Used through `font-serif`. Its figures are
 * set lining (the page root): old-style ones drop the 3 below the line, so "3D" read as "зD" (first-visit review, 2026-12-23).
 */
const serif = Cormorant_Garamond({ subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant" });

/** Title, description, canonical link and share tags (og:image comes from `opengraph-image.tsx` beside this page). */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { title, description } = getDictionary(locale).home.meta;
  const [ogLocale, otherLocale] = locale === "mn" ? ["mn_MN", "en_US"] : ["en_US", "mn_MN"];
  return {
    metadataBase: new URL(SITE.url),
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: { title, description, url: "/", siteName: "Uran", type: "website", locale: ogLocale, alternateLocale: [otherLocale] },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  // "Try an example" under the hero's photo card: the ready-made designs, straight into the studio.
  const examples = STYLE_PRESETS.map((preset) => ({ href: `/studio?model=${preset.slug}`, label: t.studio.presets[preset.slug].label }));

  return (
    <div className={`uran isolate min-h-screen bg-charcoal font-sans text-ink [font-variant-numeric:lining-nums] ${serif.variable}`}>
      <HomeNav text={t.home.nav} locale={locale} signIn={t.account.signIn} />
      <main>
        <LandingHero text={t.home.landing.hero} photoText={t.photo} examples={examples} />
        <ModelGrid text={t.home.models} studioText={t.studio} />
        <HowItWorks text={t.home.how} cta={t.home.primaryCta} patternText={t.pattern} />
        <UranMadeGallery text={t.home.made} />
        <ShowcaseSection text={t.home.landing.showcase} />
        <HomeCta text={t.home.cta} cta={t.home.primaryCta} />
        <DressWaitlist text={t.home.waitlist} />
        <HomeFaq text={t.home.faq} />
      </main>
      <HomeFooter text={t.home.footer} />
      <StickyCta label={t.home.primaryCta} />
      <HomeTracking />
    </div>
  );
}
