import type { Dictionary, Locale } from "@/types/i18n";
import { workbenchText as enWorkbench } from "./en/workbenchText";
import { workbenchText as mnWorkbench } from "./mn/workbenchText";
import { dressText as enDress } from "./en/dressText";
import { homeText as enHome } from "./en/homeText";
import { patternText as enPattern } from "./en/patternText";
import { sewingText as enSewing } from "./en/sewingText";
import { studioText as enStudio } from "./en/studioText";
import { dressText as mnDress } from "./mn/dressText";
import { homeText as mnHome } from "./mn/homeText";
import { patternText as mnPattern } from "./mn/patternText";
import { sewingText as mnSewing } from "./mn/sewingText";
import { studioText as mnStudio } from "./mn/studioText";

export function getDictionary(locale: Locale): Dictionary {
  if (locale === "en") return { workbench: enWorkbench, home: enHome, studio: enStudio, sewing: enSewing, pattern: enPattern, dress: enDress };
  return { workbench: mnWorkbench, home: mnHome, studio: mnStudio, sewing: mnSewing, pattern: mnPattern, dress: mnDress };
}
