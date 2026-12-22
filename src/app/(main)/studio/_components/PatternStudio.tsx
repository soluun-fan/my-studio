"use client";

import DictionaryProvider from "@/components/i18n/DictionaryProvider";
import type { UndraftedDetail } from "@/types/ai";
import type { PhotoLook } from "@/types/fabric";
import type { Dictionary, Locale } from "@/types/i18n";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentSpec } from "@/types/pattern";
import StudioCommandsProvider from "./StudioCommandsProvider";
import StudioWorkspace from "./StudioWorkspace";
import RuffleStudy from "./RuffleStudy";

type PatternStudioProps = {
  initialSpec: GarmentSpec; initialLook?: PhotoLook; initialOutfit?: OutfitGarment[]; showPhoto: boolean; photoDetails: UndraftedDetail[]; restoreSaved: boolean;
  dictionary: Dictionary; locale: Locale; construction?: "ruffle";
};

export default function PatternStudio({ initialSpec, initialLook, initialOutfit, showPhoto, photoDetails, restoreSaved, dictionary, locale, construction }: PatternStudioProps) {
  return (
    <DictionaryProvider dictionary={dictionary}>
      <StudioCommandsProvider>
      {construction === "ruffle" ? (
        <RuffleStudy />
      ) : (
        <StudioWorkspace initialSpec={initialSpec} initialLook={initialLook} initialOutfit={initialOutfit} showPhoto={showPhoto} photoDetails={photoDetails} restoreSaved={restoreSaved} locale={locale} />
      )}
      </StudioCommandsProvider>
    </DictionaryProvider>
  );
}
