import { VisitorLimiter } from "./VisitorLimiter";

/** `/studio/drape`: each drape is ~25 s of CPU. Two at once per visitor (an edit cancels the last); slider play stays well inside the hour's budget. */
export const drapeLimiter = new VisitorLimiter({ inFlight: 2, perWindow: 120, windowMs: 60 * 60_000 });
