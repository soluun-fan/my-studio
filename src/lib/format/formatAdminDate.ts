import type { Locale } from "@/types/i18n";

/** A date and time for the admin pages, in the page's language (Ulaanbaatar time for Mongolian, the server's otherwise). */
export function formatAdminDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "mn" ? "mn-MN" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    ...(locale === "mn" ? { timeZone: "Asia/Ulaanbaatar" } : {}),
  }).format(date);
}
