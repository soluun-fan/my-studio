import type { Metadata } from "next";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import PatternStudio from "./_components/PatternStudio";
import { findPreset } from "./_features/findPreset";

export const metadata: Metadata = {
  title: "Uran Studio",
  description: "Parametric T-shirt sewing pattern generator with a 3D preview",
};

type StudioPageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const preset = findPreset((await searchParams).model);

  return (
    <PatternStudio
      initialSpec={preset?.spec ?? DEFAULT_SPEC}
      initialPrompt={preset ? dictionary.studio.presets[preset.slug].prompt : ""}
      restoreSaved={!preset}
      dictionary={dictionary}
      locale={locale}
    />
  );
}
