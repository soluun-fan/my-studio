import type { Dictionary, Locale } from "@/types/i18n";
import { clothStoryText as enClothStory } from "./en/clothStoryText";
import { clothStoryText as mnClothStory } from "./mn/clothStoryText";
import { deelText as enDeel } from "./en/deelText";
import { deelGeneratorText as enDeelGenerator } from "./en/deelGeneratorText";
import { deelSheetText as enDeelSheet } from "./en/deelSheetText";
import { deelGeneratorText as mnDeelGenerator } from "./mn/deelGeneratorText";
import { deelSheetText as mnDeelSheet } from "./mn/deelSheetText";
import { deelFeatureText as enDeelFeature } from "./en/deelFeatureText";
import { deelFeatureText as mnDeelFeature } from "./mn/deelFeatureText";
import { deelGuideText as enDeelGuide } from "./en/deelGuideText";
import { deelGuideText as mnDeelGuide } from "./mn/deelGuideText";
import { deelPhotoText as enDeelPhoto } from "./en/deelPhotoText";
import { deelPhotoText as mnDeelPhoto } from "./mn/deelPhotoText";
import { deelHistoryText as enDeelHistory } from "./en/deelHistoryText";
import { deelHistoryText as mnDeelHistory } from "./mn/deelHistoryText";
import { dressText as enDress } from "./en/dressText";
import { homeText as mnHome } from "./mn/homeText";
import { homeStoryText as mnHomeStory } from "./mn/homeStoryText";
import { homeCatalogText as mnHomeCatalog } from "./mn/homeCatalogText";
import { homeFeaturesText as mnHomeFeatures } from "./mn/homeFeaturesText";
import { photoText as mnPhoto } from "./mn/photoText";
import { tryOnText as mnTryOn } from "./mn/tryOnText";
import { patternText as mnPattern } from "./mn/patternText";
import { sewingText as mnSewing } from "./mn/sewingText";
import { studioText as mnStudio } from "./mn/studioText";
import { studio3dText as mnStudio3d } from "./mn/studio3dText";
import { wizardText as mnWizard } from "./mn/wizardText";
import { workbenchText as mnWorkbench } from "./mn/workbenchText";
import { deelText as mnDeel } from "./mn/deelText";
import { dressText as mnDress } from "./mn/dressText";
import { homeText as enHome } from "./en/homeText";
import { homeStoryText as enHomeStory } from "./en/homeStoryText";
import { homeCatalogText as enHomeCatalog } from "./en/homeCatalogText";
import { homeFeaturesText as enHomeFeatures } from "./en/homeFeaturesText";
import { photoText as enPhoto } from "./en/photoText";
import { tryOnText as enTryOn } from "./en/tryOnText";
import { patternText as enPattern } from "./en/patternText";
import { sewingText as enSewing } from "./en/sewingText";
import { studioText as enStudio } from "./en/studioText";
import { studio3dText as enStudio3d } from "./en/studio3dText";
import { wizardText as enWizard } from "./en/wizardText";
import { workbenchText as enWorkbench } from "./en/workbenchText";

export function getDictionary(locale: Locale): Dictionary {
  if (locale === "en")
    return {
      home: enHome,
      homeStory: enHomeStory,
      clothStory: enClothStory,
      homeCatalog: enHomeCatalog,
      homeFeatures: enHomeFeatures,
      studio: enStudio,
      studio3d: enStudio3d,
      sewing: enSewing,
      pattern: enPattern,
      wizard: enWizard,
      photo: enPhoto,
      tryOn: enTryOn,
      dress: enDress,
      deel: enDeel,
      deelSheet: enDeelSheet,
      deelGenerator: enDeelGenerator,
      deelFeature: enDeelFeature,
      deelGuide: enDeelGuide,
      deelPhoto: enDeelPhoto,
      deelHistory: enDeelHistory,
      workbench: enWorkbench,
    };
  return {
    home: mnHome,
    homeStory: mnHomeStory,
    clothStory: mnClothStory,
    homeCatalog: mnHomeCatalog,
    homeFeatures: mnHomeFeatures,
    studio: mnStudio,
    studio3d: mnStudio3d,
    sewing: mnSewing,
    pattern: mnPattern,
    wizard: mnWizard,
    photo: mnPhoto,
    tryOn: mnTryOn,
    dress: mnDress,
    deel: mnDeel,
    deelSheet: mnDeelSheet,
    deelGenerator: mnDeelGenerator,
    deelFeature: mnDeelFeature,
    deelGuide: mnDeelGuide,
    deelPhoto: mnDeelPhoto,
    deelHistory: mnDeelHistory,
    workbench: mnWorkbench,
  };
}
