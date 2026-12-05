"use client";

import DictionaryProvider from "@/components/i18n/DictionaryProvider";
import type { Dictionary, Locale } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import StudioWorkspace from "./StudioWorkspace";

type PatternStudioProps = { initialSpec: GarmentSpec; initialPrompt: string; restoreSaved: boolean; dictionary: Dictionary; locale: Locale };

export default function PatternStudio({ initialSpec, initialPrompt, restoreSaved, dictionary, locale }: PatternStudioProps) {
  return (
    <DictionaryProvider dictionary={dictionary}>
      <StudioWorkspace initialSpec={initialSpec} initialPrompt={initialPrompt} restoreSaved={restoreSaved} locale={locale} />
    </DictionaryProvider>
  );
}
