"use client";

import DictionaryProvider from "@/components/i18n/DictionaryProvider";
import type { PhotoLook } from "@/types/fabric";
import type { Dictionary, Locale } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import StudioWorkspace from "./StudioWorkspace";
import RuffleStudy from "./RuffleStudy";

type PatternStudioProps = {
  initialSpec: GarmentSpec; initialPrompt: string; initialLook?: PhotoLook; showPhoto: boolean; restoreSaved: boolean;
  dictionary: Dictionary; locale: Locale; construction?: "ruffle"; initialGarment?: "deel"; measureFirst?: boolean;
};

export default function PatternStudio({ initialSpec, initialPrompt, initialLook, showPhoto, restoreSaved, dictionary, locale, construction, initialGarment, measureFirst }: PatternStudioProps) {
  return (
    <DictionaryProvider dictionary={dictionary}>
      {construction === "ruffle" ? (
        <RuffleStudy />
      ) : (
        <StudioWorkspace initialSpec={initialSpec} initialPrompt={initialPrompt} initialLook={initialLook} showPhoto={showPhoto} restoreSaved={restoreSaved} locale={locale} initialGarment={initialGarment} measureFirst={measureFirst} />
      )}
    </DictionaryProvider>
  );
}
