/**
 * Where somebody stopped, earliest first:
 * `visit` looked only · `signed_in` no photo · `upload` a photo chosen, never sent · `generating` left while the AI read it ·
 * `failed` the AI or the 3D garment failed · `sign_in_wall` asked to sign in for their photo, and did not · `read` read, 3D never finished ·
 * `image` saw the 3D garment, never the pattern.
 */
export const STOP_STAGES = ["visit", "signed_in", "upload", "generating", "failed", "sign_in_wall", "read", "image"] as const;
