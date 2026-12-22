import { VisitorLimiter } from "./VisitorLimiter";

/** `/api/describe-parts` per visitor (D-67): a hosted reader may charge per answer. 30 an hour in production, 500 in development. */
export const describeLimiter = new VisitorLimiter({ inFlight: 1, perWindow: process.env.NODE_ENV === "development" ? 500 : 30, windowMs: 60 * 60_000 });
