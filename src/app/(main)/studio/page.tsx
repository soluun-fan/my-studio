import type { Metadata } from "next";
import { DEFAULT_SPEC, STUDIO_PROMPT_MAX_CHARS } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import PatternStudio from "./_components/PatternStudio";
import { findPreset } from "./_features/findPreset";
import { parsePrompt } from "./_features/parsePrompt";
import { readSpecParams } from "./_features/readSpecParams";

export const metadata: Metadata = {
  title: "Uran Studio",
  description: "Parametric T-shirt sewing pattern generator with a 3D preview",
};

type StudioPageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

/** `?garment=deel` and the /deel route's `?kind=deel` open the deel; `?model=`, `?fit=` or `?prompt=` opens a tee instead of the saved one. */
export default async function StudioPage({ searchParams }: StudioPageProps) {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const params = await searchParams;
  const preset = findPreset(params.model);
  const prompt = typeof params.prompt === "string" ? params.prompt.trim().slice(0, STUDIO_PROMPT_MAX_CHARS) : "";
  const linkedSpec = readSpecParams(params) ?? (prompt ? parsePrompt(prompt, DEFAULT_SPEC).spec : undefined);

  return (
    <PatternStudio
      initialSpec={preset?.spec ?? linkedSpec ?? DEFAULT_SPEC}
      initialPrompt={preset ? dictionary.studio.presets[preset.slug].prompt : prompt}
      restoreSaved={!preset && !linkedSpec}
      dictionary={dictionary}
      locale={locale}
      construction={params.construction === "ruffle" ? "ruffle" : undefined}
      initialGarment={
        params.garment === "deel" || params.kind === "deel" ? "deel" : undefined
      }
    />
  );
}
