import type { avatarText } from "@/lib/i18n/en/avatarText";
import type { dressText } from "@/lib/i18n/en/dressText";
import type { homeText } from "@/lib/i18n/en/homeText";
import type { propertiesText } from "@/lib/i18n/en/propertiesText";
import type { photoText } from "@/lib/i18n/en/photoText";
import type { patternText } from "@/lib/i18n/en/patternText";
import type { sewingText } from "@/lib/i18n/en/sewingText";
import type { studioText } from "@/lib/i18n/en/studioText";
import type { studio3dText } from "@/lib/i18n/en/studio3dText";
import type { wizardText } from "@/lib/i18n/en/wizardText";
import type { workbenchText } from "@/lib/i18n/en/workbenchText";

import type { toolsText } from "@/lib/i18n/en/toolsText";

export type Locale = "mn" | "en";

export type Dictionary = {
  tools: typeof toolsText;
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
};
