/**
 * The steps from entering the site to a pattern, in order. `generation_started`, `generation_failed` and `photo_read` are written
 * by the photo route itself; the browser reports the others.
 * - `visit`, `signed_in`: a page opened, and opened while signed in (each once a day per person)
 * - `image_uploaded`: a photo chosen that opens as an image
 * - `generation_started`: the server took the photo; `photo_read`: the AI read the garment; `generation_failed`: it could not, or
 *   the 3D garment could not be made (`detail` says which; `sign_in`: a signed-out visitor's photo, which is not read)
 * - `image_generated`: the 3D garment made from the photo is on screen
 * - `pattern_generated`: the sewing pattern made from the photo is on screen (the guided studio's print step)
 */
export const JOURNEY_EVENTS = [
  "visit", "signed_in", "image_uploaded", "generation_started", "generation_failed", "photo_read", "image_generated", "pattern_generated",
] as const;
