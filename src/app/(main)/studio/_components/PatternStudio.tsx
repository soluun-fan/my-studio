"use client";

import DictionaryProvider from "@/components/i18n/DictionaryProvider";
import type { Dictionary, Locale } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import RuffleStudy from "./RuffleStudy";
import StudioWorkspace from "./StudioWorkspace";

type PatternStudioProps = { initialSpec: GarmentSpec; initialPrompt: string; restoreSaved: boolean; dictionary: Dictionary; locale: Locale; construction?: "ruffle"; initialGarment?: "deel" };

export default function PatternStudio({ initialSpec, initialPrompt, restoreSaved, dictionary, locale, construction, initialGarment }: PatternStudioProps) {
  return (
    <DictionaryProvider dictionary={dictionary}>
      {construction === "ruffle" ? <RuffleStudy /> : <StudioWorkspace initialSpec={initialSpec} initialPrompt={initialPrompt} restoreSaved={restoreSaved} locale={locale} initialGarment={initialGarment} />}
    </DictionaryProvider>
  );
}
