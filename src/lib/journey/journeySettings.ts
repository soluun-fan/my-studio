export const JOURNEY = {
  /** Cookie with this browser's random id, kept for a year. */
  cookie: "uran_visitor",
  cookieSeconds: 60 * 60 * 24 * 365,
  /** This tab's current photo run. */
  runKey: "uran.journey.run",
  /** Days start at midnight in Ulaanbaatar (UTC+8, no summer time). */
  utcOffsetMs: 8 * 60 * 60_000,
  /** Someone quiet for this long has left; before that they may still be working. */
  leftAfterMs: 30 * 60_000,
};
