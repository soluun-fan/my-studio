import { VisitorLimiter } from "./VisitorLimiter";

/**
 * `/api/analyse-tee-photo` per visitor: a hosted vision model may charge per read. 20 an hour in production; in development
 * (`npm run dev`, never a deployed site) 500, so the photo eval (`eval:photos`, ~55 reads) runs without restarting the server
 * between batches. The day's cap on all reads (`photoDailyLimiter`) still holds in both.
 */
export const photoLimiter = new VisitorLimiter({ inFlight: 1, perWindow: process.env.NODE_ENV === "development" ? 500 : 20, windowMs: 60 * 60_000 });
