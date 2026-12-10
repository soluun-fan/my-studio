import type { clothStoryText } from "@/lib/i18n/en/clothStoryText";
import type { deelText } from "@/lib/i18n/en/deelText";
import type { deelGeneratorText } from "@/lib/i18n/en/deelGeneratorText";
import type { deelSheetText } from "@/lib/i18n/en/deelSheetText";
import type { deelFeatureText } from "@/lib/i18n/en/deelFeatureText";
import type { dressText } from "@/lib/i18n/en/dressText";
import type { homeCatalogText } from "@/lib/i18n/en/homeCatalogText";
import type { homeFeaturesText } from "@/lib/i18n/en/homeFeaturesText";
import type { homeStoryText } from "@/lib/i18n/en/homeStoryText";
import type { homeText } from "@/lib/i18n/en/homeText";
import type { photoText } from "@/lib/i18n/en/photoText";
import type { patternText } from "@/lib/i18n/en/patternText";
import type { sewingText } from "@/lib/i18n/en/sewingText";
import type { studioText } from "@/lib/i18n/en/studioText";
import type { studio3dText } from "@/lib/i18n/en/studio3dText";
import type { wizardText } from "@/lib/i18n/en/wizardText";
import type { workbenchText } from "@/lib/i18n/en/workbenchText";

export type Locale = "mn" | "en";

export type Dictionary = {
  home: typeof homeText;
  homeStory: typeof homeStoryText;
  clothStory: typeof clothStoryText;
  homeCatalog: typeof homeCatalogText;
  homeFeatures: typeof homeFeaturesText;
  studio: typeof studioText;
  studio3d: typeof studio3dText;
  sewing: typeof sewingText;
  pattern: typeof patternText;
  wizard: typeof wizardText;
  photo: typeof photoText;
  dress: typeof dressText;
  deel: typeof deelText;
  deelSheet: typeof deelSheetText;
  deelGenerator: typeof deelGeneratorText;
  deelFeature: typeof deelFeatureText;
  workbench: typeof workbenchText;
};
