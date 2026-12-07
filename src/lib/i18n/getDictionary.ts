import type { Dictionary, Locale } from "@/types/i18n";
import { homeText as enHome } from "./en/homeText";
import { photoText as enPhoto } from "./en/photoText";
import { patternText as enPattern } from "./en/patternText";
import { sewingText as enSewing } from "./en/sewingText";
import { studioText as enStudio } from "./en/studioText";
import { wizardText as enWizard } from "./en/wizardText";
import { homeText as mnHome } from "./mn/homeText";
import { photoText as mnPhoto } from "./mn/photoText";
import { patternText as mnPattern } from "./mn/patternText";
import { sewingText as mnSewing } from "./mn/sewingText";
import { studioText as mnStudio } from "./mn/studioText";
import { wizardText as mnWizard } from "./mn/wizardText";

export function getDictionary(locale: Locale): Dictionary {
  if (locale === "en") return { home: enHome, studio: enStudio, sewing: enSewing, pattern: enPattern, wizard: enWizard, photo: enPhoto };
  return { home: mnHome, studio: mnStudio, sewing: mnSewing, pattern: mnPattern, wizard: mnWizard, photo: mnPhoto };
}
