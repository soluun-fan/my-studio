import { VisitorLimiter } from "./VisitorLimiter";

/** `/api/analyse-tee-photo` per visitor: a hosted vision model may charge per read. */
export const photoLimiter = new VisitorLimiter({ inFlight: 1, perWindow: 20, windowMs: 60 * 60_000 });
