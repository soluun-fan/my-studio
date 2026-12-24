import { VisitorLimiter } from "./VisitorLimiter";

/** `/api/feedback`: a few messages from one address in ten minutes, so the form cannot be used to flood the table. */
export const feedbackLimiter = new VisitorLimiter({ inFlight: 2, perWindow: 5, windowMs: 10 * 60_000 });
