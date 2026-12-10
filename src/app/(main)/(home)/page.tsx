import type { Metadata } from "next";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import AiStudio from "./_components/AiStudio";
import AnatomySection from "./_components/AnatomySection";
import ClosingFold from "./_components/ClosingFold";
import ClothStory from "./_components/ClothStory";
import CraftSteps from "./_components/CraftSteps";
import FoldHero from "./_components/FoldHero";
import GarmentLibrary from "./_components/GarmentLibrary";
import GarmentSpread from "./_components/GarmentSpread";
import HomeFooter from "./_components/HomeFooter";
import HomeNav from "./_components/HomeNav";
import MeasureLab from "./_components/MeasureLab";
import { atelierFontClass } from "./_features/atelierFonts";
import { deelShapes } from "./_features/deelShapes";
import { storyMeasures } from "./_features/storyMeasures";

export async function generateMetadata(): Promise<Metadata> {
  return getDictionary(await getLocale()).home.meta;
}

/** Landing: the deel told through its folds, from one length of cloth (3D story) to the pattern, the body, the parts and the studio. */
export default async function HomePage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const draft = draftDeel(DEEL_DEMO_INPUT);
  const shapes = deelShapes(draft);

  return (
    <div className={`uran light atelier ${atelierFontClass} min-h-screen font-sans text-ink`}>
      <HomeNav text={t.home.nav} locale={locale} />
      <main>
        <ClothStory
          draft={draft}
          measures={storyMeasures(draft)}
          hero={t.home.hero}
          text={t.clothStory}
          fallback={<FoldHero text={t.home.hero} shapes={shapes} />}
        />
        <GarmentSpread text={t.homeStory.spread} shapes={shapes} points={draft.points} />
        <MeasureLab text={t.homeStory.measure} checkText={t.deel.checks} />
        <AnatomySection text={t.homeStory.anatomy} shapes={shapes} />
        <GarmentLibrary text={t.homeCatalog.library} draft={draft} deelLabels={t.deel.labels} presetText={t.studio.presets} />
        <CraftSteps text={t.homeCatalog.craft} />
        <AiStudio text={t.homeCatalog.ai} photoText={t.photo} presetText={t.studio.presets} />
        <ClosingFold text={t.home.closing} shapes={shapes} foldLabel={t.homeStory.spread.foldLabel} />
      </main>
      <HomeFooter text={t.home.footer} nav={t.home.nav} />
    </div>
  );
}
