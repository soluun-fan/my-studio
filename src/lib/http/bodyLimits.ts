/**
 * The largest request body (bytes) each server route reads. Real requests are a few kB; the spec limits leave room for the
 * largest garment the schemas allow in practice (24 drawn pieces, hundreds of internal lines, an outfit of four garments).
 */
export const BODY_LIMITS = {
  /** `/studio/drape`: a garment plus up to four garments underneath. */
  drape: 16_000_000,
  /** `/studio/seams`: one garment. */
  spec: 8_000_000,
  /** `/studio/mannequin`: measurements and mannequin settings. */
  mannequin: 64_000,
  /** `/api/journey`: one step of a visit. */
  journey: 4_000,
  /** `/api/feedback`: one message (Cyrillic takes two bytes a letter, more when escaped). */
  feedback: 16_000,
  /** `/api/analyse-tee-photo`: the photo (`AI_SETTINGS.maxImageBytes`) and the multipart wrapping round it. */
  photo: 5_100_000,
} as const;
