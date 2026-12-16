import { VisitorLimiter } from "./VisitorLimiter";

/** All photo reads together, per server instance and day: a ceiling on what a paid vision key can spend. */
export const photoDailyLimiter = new VisitorLimiter({ inFlight: 4, perWindow: 300, windowMs: 24 * 60 * 60_000 });
