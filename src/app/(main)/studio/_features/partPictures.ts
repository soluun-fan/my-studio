import type { PartLook } from "@/types/addedPart";

/**
 * The Parts tray's drawings on a 48 × 48 sheet: `garment`, a faint outline of where the part goes; `part`, the part itself, filled;
 * `lines`, its folds and seams.
 */
export const PART_PICTURES: Record<PartLook, { garment: string; part: string; lines: string }> = {
  ruffle: { garment: "M13 4H35L37 27H11Z", part: "M11 27H37L43 40Q39 44 35 40T27 40T19 40T11 40T5 40Z", lines: "M15 27L11 40M20 27L19 40M24 27V40M28 27L29 40M33 27L37 40" },
  flounce: { garment: "M15 4H33L34 23H14Z", part: "M14 23H34L45 39Q38 46 31 40Q24 35 17 41Q10 46 3 39Z", lines: "M19 23Q16 32 12 42M29 23Q31 32 36 42" },
  tier: { garment: "M17 3H31L32 13H16Z", part: "M16 13H32L36 26H12ZM12 26H36L42 43H6Z", lines: "M20 13L18 26M28 13L30 26M18 26L15 43M24 26V43M30 26L33 43" },
  peplum: { garment: "M13 4H35L32 20H16ZM14 32H34L36 45H12Z", part: "M16 20H32L41 34Q32 40 24 37Q16 40 7 34Z", lines: "M20 20L16 37M28 20L32 37" },
  capeCollar: { garment: "M12 26V44H36V26", part: "M18 8Q24 13 30 8Q42 14 45 34Q24 42 3 34Q6 14 18 8Z", lines: "M17 14Q12 24 12 36M31 14Q36 24 36 36M24 12V38" },
  bellCuff: { garment: "M18 3H30V22H18Z", part: "M18 22H30L41 42Q24 48 7 42Z", lines: "M22 22L18 45M26 22L30 45" },
  band: { garment: "M13 5H35L37 33H11Z", part: "M10.5 33H37.5L38 42H10Z", lines: "M11 36H37M11 39.5H37" },
  patch: { garment: "M15 5Q24 11 33 5L43 13L38 20L35 18V44H13V18L10 20L5 13Z", part: "M18 20H30V33L24 37L18 33Z", lines: "M20 22.5H28" },
};
