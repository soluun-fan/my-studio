import type { Locale } from "@/types/i18n";

/** A day and time in Ulaanbaatar, short enough for a table. */
export function formatMoment(at: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "mn" ? "mn-MN" : "en-GB", {
    timeZone: "Asia/Ulaanbaatar", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(at);
}
