import { VisitorLimiter } from "./VisitorLimiter";

/** `/api/journey`: a visit sends a handful of small events; a class sharing one address still fits. */
export const journeyLimiter = new VisitorLimiter({ inFlight: 20, perWindow: 600, windowMs: 10 * 60_000 });
