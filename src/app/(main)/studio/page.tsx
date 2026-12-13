import type { Metadata } from "next";
import { DEFAULT_SPEC, STUDIO_PROMPT_MAX_CHARS } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import PatternStudio from "./_components/PatternStudio";
import { findPreset } from "./_features/findPreset";
import { parsePrompt } from "./_features/parsePrompt";
import { deelPhotoStart } from "./_features/deelPhotoStart";
import { measuredSpec } from "./_features/measuredSpec";
import { readDetailsParam } from "./_features/readDetailsParam";
import { readHemParams } from "./_features/readHemParams";
import { readSleeveParam } from "./_features/readSleeveParam";
import { readLookParams } from "./_features/readLookParams";
import { readSpecParams } from "./_features/readSpecParams";

export const metadata: Metadata = {
  title: "Uran Studio",
  description: "Parametric T-shirt sewing pattern generator with a 3D preview",
};

type StudioPageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

/**
 * `?garment=deel` opens the deel; `?model=` opens a preset; `?fit=…` (photo reading) or `?prompt=…` (description) opens that garment
 * instead of the saved one. A photo reading also names its fabric and colours (`?fabric=…`), `?photo=1` shows the photo beside it
 * and `?details=` lists what the photo showed that Uran does not draft. A deel read from a photo comes as `?garment=deel` with those.
 */
export default async function StudioPage({ searchParams }: StudioPageProps) {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const params = await searchParams;
  const preset = findPreset(params.model);
  const prompt = typeof params.prompt === "string" ? params.prompt.trim().slice(0, STUDIO_PROMPT_MAX_CHARS) : "";
  const isDeel = params.garment === "deel";
  const linkSpec = readSpecParams(params), hem = readHemParams(params), sleeveAt = readSleeveParam(params);
  // Where a photo showed the hem and sleeve end gives the lengths on the wearer's own figure; otherwise its named ones stay.
  const photoSpec = linkSpec && measuredSpec(linkSpec, hem, sleeveAt);
  const linkedSpec = photoSpec ?? (prompt ? parsePrompt(prompt, DEFAULT_SPEC).spec : undefined);
  const isPhotoLink = !preset && (Boolean(photoSpec) || isDeel);
  const photoLook = isPhotoLink ? readLookParams(params) : undefined;
  // A deel read from a photo takes the length and sleeve the photo showed.
  const deelStart = isDeel ? deelPhotoStart(hem, sleeveAt) : undefined;

  return (
    <PatternStudio
      initialSpec={preset?.spec ?? linkedSpec ?? DEFAULT_SPEC}
      initialPrompt={preset ? dictionary.studio.presets[preset.slug].prompt : prompt}
      initialLook={photoLook}
      showPhoto={isPhotoLink && params.photo === "1"}
      photoDetails={isPhotoLink ? readDetailsParam(params.details) : []}
      restoreSaved={!preset && !linkedSpec}
      dictionary={dictionary}
      locale={locale}
      construction={params.construction === "ruffle" ? "ruffle" : undefined}
      initialGarment={isDeel ? "deel" : undefined}
      deelStart={deelStart}
    />
  );
}
