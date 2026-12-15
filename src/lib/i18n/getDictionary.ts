import type { Dictionary, Locale } from "@/types/i18n";
import { avatarText as enAvatar } from "./en/avatarText";
import { avatarText as mnAvatar } from "./mn/avatarText";
import { dressText as enDress } from "./en/dressText";
import { historyText as enHistory } from "./en/historyText";
import { historyText as mnHistory } from "./mn/historyText";
import { homeText as enHome } from "./en/homeText";
import { menuText as enMenus } from "./en/menuText";
import { menuText as mnMenus } from "./mn/menuText";
import { photoText as enPhoto } from "./en/photoText";
import { posingText as enPosing } from "./en/posingText";
import { projectText as enProject } from "./en/projectText";
import { projectText as mnProject } from "./mn/projectText";
import { propertiesText as enProperties } from "./en/propertiesText";
import { patternText as enPattern } from "./en/patternText";
import { sewingText as enSewing } from "./en/sewingText";
import { studioText as enStudio } from "./en/studioText";
import { studio3dText as enStudio3d } from "./en/studio3dText";
import { toolbarText as enToolbar } from "./en/toolbarText";
import { toolbarText as mnToolbar } from "./mn/toolbarText";
import { wizardText as enWizard } from "./en/wizardText";
import { workbenchText as enWorkbench } from "./en/workbenchText";
import { dressText as mnDress } from "./mn/dressText";
import { homeText as mnHome } from "./mn/homeText";
import { photoText as mnPhoto } from "./mn/photoText";
import { posingText as mnPosing } from "./mn/posingText";
import { propertiesText as mnProperties } from "./mn/propertiesText";
import { patternText as mnPattern } from "./mn/patternText";
import { sewingText as mnSewing } from "./mn/sewingText";
import { studioText as mnStudio } from "./mn/studioText";
import { studio3dText as mnStudio3d } from "./mn/studio3dText";
import { wizardText as mnWizard } from "./mn/wizardText";
import { workbenchText as mnWorkbench } from "./mn/workbenchText";

export function getDictionary(locale: Locale): Dictionary {
  if (locale === "en") return { home: enHome, studio: enStudio, studio3d: enStudio3d, avatar: enAvatar, sewing: enSewing, pattern: enPattern, wizard: enWizard, photo: enPhoto, dress: enDress, workbench: enWorkbench, properties: enProperties, toolbar: enToolbar, posing: enPosing, history: enHistory, project: enProject, menus: enMenus };
  return { home: mnHome, studio: mnStudio, studio3d: mnStudio3d, avatar: mnAvatar, sewing: mnSewing, pattern: mnPattern, wizard: mnWizard, photo: mnPhoto, dress: mnDress, workbench: mnWorkbench, properties: mnProperties, toolbar: mnToolbar, posing: mnPosing, history: mnHistory, project: mnProject, menus: mnMenus };
}
