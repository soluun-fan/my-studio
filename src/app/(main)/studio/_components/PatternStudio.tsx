"use client";

import DictionaryProvider from "@/components/i18n/DictionaryProvider";
import type { UndraftedDetail } from "@/types/ai";
import type { DeelPhotoStart } from "@/types/deel";
import type { PhotoLook } from "@/types/fabric";
import type { Dictionary, Locale } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import StudioWorkspace from "./StudioWorkspace";
import RuffleStudy from "./RuffleStudy";

type PatternStudioProps = {
  initialSpec: GarmentSpec; initialPrompt: string; initialLook?: PhotoLook; showPhoto: boolean; photoDetails: UndraftedDetail[]; restoreSaved: boolean;
  dictionary: Dictionary; locale: Locale; construction?: "ruffle"; initialGarment?: "deel"; deelStart?: DeelPhotoStart;
};

export default function PatternStudio({ initialSpec, initialPrompt, initialLook, showPhoto, photoDetails, restoreSaved, dictionary, locale, construction, initialGarment, deelStart }: PatternStudioProps) {
  return (
    <DictionaryProvider dictionary={dictionary}>
      {construction === "ruffle" ? (
        <RuffleStudy />
      ) : (
        <StudioWorkspace initialSpec={initialSpec} initialPrompt={initialPrompt} initialLook={initialLook} showPhoto={showPhoto} photoDetails={photoDetails} restoreSaved={restoreSaved} locale={locale} initialGarment={initialGarment} deelStart={deelStart} />
      )}
    </DictionaryProvider>
  );
}
