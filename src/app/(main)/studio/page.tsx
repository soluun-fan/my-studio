import type { Metadata } from "next";
import { DEFAULT_SPEC, STUDIO_PROMPT_MAX_CHARS } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import PatternStudio from "./_components/PatternStudio";
import { findPreset } from "./_features/findPreset";
import { parsePrompt } from "./_features/parsePrompt";
import { readLookParams } from "./_features/readLookParams";
import { readSpecParams } from "./_features/readSpecParams";

export const metadata: Metadata = {
  title: "Uran Studio",
  description: "Parametric T-shirt sewing pattern generator with a 3D preview",
};

type StudioPageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

/**
 * `?garment=deel` opens the deel; `?model=` opens a preset; `?fit=…` (photo reading) or `?prompt=…` (description) opens that garment
 * instead of the saved one. A photo reading also names its fabric and colours (`?fabric=…`), and `?photo=1` shows the photo beside it.
 */
export default async function StudioPage({ searchParams }: StudioPageProps) {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const params = await searchParams;
  const preset = findPreset(params.model);
  const prompt = typeof params.prompt === "string" ? params.prompt.trim().slice(0, STUDIO_PROMPT_MAX_CHARS) : "";
  const photoSpec = readSpecParams(params);
  const linkedSpec = photoSpec ?? (prompt ? parsePrompt(prompt, DEFAULT_SPEC).spec : undefined);
  const deelFromPhoto = params.garment === "deel" && params.measure === "1";
  const photoLook = !preset && (photoSpec || deelFromPhoto) ? readLookParams(params) : undefined;

  return (
    <PatternStudio
      initialSpec={preset?.spec ?? linkedSpec ?? DEFAULT_SPEC}
      initialPrompt={preset ? dictionary.studio.presets[preset.slug].prompt : prompt}
      initialLook={photoLook}
      showPhoto={!preset && (Boolean(photoSpec) || deelFromPhoto) && params.photo === "1"}
      restoreSaved={!preset && !linkedSpec}
      dictionary={dictionary}
      locale={locale}
      construction={params.construction === "ruffle" ? "ruffle" : undefined}
      initialGarment={params.garment === "deel" ? "deel" : undefined}
      measureFirst={deelFromPhoto}
    />
  );
}
