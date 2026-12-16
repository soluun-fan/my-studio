import { VisitorLimiter } from "./VisitorLimiter";

/** `/studio/mannequin`: a page load asks for a few; measurement edits ask again. */
export const mannequinLimiter = new VisitorLimiter({ inFlight: 2, perWindow: 120, windowMs: 60 * 60_000 });
