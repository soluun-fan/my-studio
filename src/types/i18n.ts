import type { dressText } from "@/lib/i18n/en/dressText";
import type { homeText } from "@/lib/i18n/en/homeText";
import type { patternText } from "@/lib/i18n/en/patternText";
import type { sewingText } from "@/lib/i18n/en/sewingText";
import type { studioText } from "@/lib/i18n/en/studioText";

export type Locale = "mn" | "en";

export type Dictionary = {
  home: typeof homeText;
  studio: typeof studioText;
  sewing: typeof sewingText;
  pattern: typeof patternText;
  dress: typeof dressText;
};
