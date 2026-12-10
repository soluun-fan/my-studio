import type { Dictionary, Locale } from "@/types/i18n";
import { deelText as enDeel } from "./en/deelText";
import { dressText as enDress } from "./en/dressText";
import { homeText as enHome } from "./en/homeText";
import { photoText as enPhoto } from "./en/photoText";
import { patternText as enPattern } from "./en/patternText";
import { sewingText as enSewing } from "./en/sewingText";
import { studioText as enStudio } from "./en/studioText";
import { studio3dText as enStudio3d } from "./en/studio3dText";
import { wizardText as enWizard } from "./en/wizardText";
import { workbenchText as enWorkbench } from "./en/workbenchText";
import { deelText as mnDeel } from "./mn/deelText";
import { dressText as mnDress } from "./mn/dressText";
import { homeText as mnHome } from "./mn/homeText";
import { photoText as mnPhoto } from "./mn/photoText";
import { patternText as mnPattern } from "./mn/patternText";
import { sewingText as mnSewing } from "./mn/sewingText";
import { studioText as mnStudio } from "./mn/studioText";
import { studio3dText as mnStudio3d } from "./mn/studio3dText";
import { wizardText as mnWizard } from "./mn/wizardText";
import { workbenchText as mnWorkbench } from "./mn/workbenchText";

export function getDictionary(locale: Locale): Dictionary {
  if (locale === "en") return { home: enHome, studio: enStudio, studio3d: enStudio3d, sewing: enSewing, pattern: enPattern, wizard: enWizard, photo: enPhoto, dress: enDress, deel: enDeel, workbench: enWorkbench };
  return { home: mnHome, studio: mnStudio, studio3d: mnStudio3d, sewing: mnSewing, pattern: mnPattern, wizard: mnWizard, photo: mnPhoto, dress: mnDress, deel: mnDeel, workbench: mnWorkbench };
}
