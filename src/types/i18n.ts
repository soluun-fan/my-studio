import type { avatarText } from "@/lib/i18n/en/avatarText";
import type { dressText } from "@/lib/i18n/en/dressText";
import type { historyText } from "@/lib/i18n/en/historyText";
import type { homeText } from "@/lib/i18n/en/homeText";
import type { libraryText } from "@/lib/i18n/en/libraryText";
import type { menuText } from "@/lib/i18n/en/menuText";
import type { posingText } from "@/lib/i18n/en/posingText";
import type { projectText } from "@/lib/i18n/en/projectText";
import type { propertiesText } from "@/lib/i18n/en/propertiesText";
import type { photoText } from "@/lib/i18n/en/photoText";
import type { patternText } from "@/lib/i18n/en/patternText";
import type { sewingText } from "@/lib/i18n/en/sewingText";
import type { studioText } from "@/lib/i18n/en/studioText";
import type { studio3dText } from "@/lib/i18n/en/studio3dText";
import type { toolbarText } from "@/lib/i18n/en/toolbarText";
import type { wizardText } from "@/lib/i18n/en/wizardText";
import type { workbenchText } from "@/lib/i18n/en/workbenchText";

export type Locale = "mn" | "en";

export type Dictionary = {
  home: typeof homeText;
  studio: typeof studioText;
  studio3d: typeof studio3dText;
  avatar: typeof avatarText;
  sewing: typeof sewingText;
  pattern: typeof patternText;
  wizard: typeof wizardText;
  photo: typeof photoText;
  dress: typeof dressText;
  workbench: typeof workbenchText;
  properties: typeof propertiesText;
  toolbar: typeof toolbarText;
  posing: typeof posingText;
  history: typeof historyText;
  project: typeof projectText;
  menus: typeof menuText;
  library: typeof libraryText;
};
