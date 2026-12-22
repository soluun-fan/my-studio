"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/types/i18n";

const subscribe = () => () => undefined;
/** The `locale` cookie the root layout reads too (`getLocale`); `global-error` replaces that layout, so `<html lang>` can't be trusted. */
const readLocale = (): Locale => {
  const chosen = /(?:^|;\s*)locale=(\w+)/.exec(document.cookie)?.[1];
  return chosen === "en" ? "en" : "mn";
};

/**
 * The visitor's language for client pieces that sit outside `DictionaryProvider` (the error pages). Mongolian, the default,
 * while the server renders and during hydration, so both render the same.
 */
export function usePageLocale(): Locale {
  return useSyncExternalStore(subscribe, readLocale, () => "mn");
}
