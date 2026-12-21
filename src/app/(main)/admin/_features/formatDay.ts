import type { Locale } from "@/types/i18n";

/** A date as the reader writes it (e.g. "2026.12.18" in Mongolian, "18 Dec 2026" in English). */
export function formatDay(at: number, locale: Locale): string {
  const tag = locale === "mn" ? "mn-MN" : "en-GB";
  return new Intl.DateTimeFormat(tag, { year: "numeric", month: "short", day: "numeric" }).format(at);
}
