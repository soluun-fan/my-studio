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
  frill: { garment: "M13 4H35L37 33H11Z", part: "M11 33H37L39 39Q36 42 33 39T27 39T21 39T15 39T9 39Z", lines: "M16 33L15 39M21 33V39M27 33V39M32 33L33 39" },
  peterPanCollar: { garment: "M10 10L18 6Q24 11 30 6L38 10V44H10Z", part: "M18 6Q24 11 30 6Q35 8 34 13Q32 19 25 16L24 15L23 16Q16 19 14 13Q13 8 18 6Z", lines: "M24 11V15" },
  sailorCollar: { garment: "M10 10L18 6Q24 11 30 6L38 10V44H10Z", part: "M18 6Q24 10 30 6L38 10L25 29H23L10 10Z", lines: "M19 10L24 23L29 10" },
  flutterSleeve: { garment: "M16 6Q24 11 32 6L33 12Q34 18 37 20V44H11V20Q14 18 15 12Z", part: "M33 10Q38 12 37 20L45 28Q41 32 37 28Q34 32 31 27ZM15 10Q10 12 11 20L3 28Q7 32 11 28Q14 32 17 27Z", lines: "M36 16L41 29M12 16L7 29" },
  capSleeve: { garment: "M16 6Q24 11 32 6L33 12Q34 18 37 20V44H11V20Q14 18 15 12Z", part: "M32 7Q39 9 40 18L36 21Q35 15 32 13ZM16 7Q9 9 8 18L12 21Q13 15 16 13Z", lines: "M36 11L38 19M12 11L10 19" },
  patch: { garment: "M15 5Q24 11 33 5L43 13L38 20L35 18V44H13V18L10 20L5 13Z", part: "M18 20H30V33L24 37L18 33Z", lines: "M20 22.5H28" },
  // D-73: ornaments. A deel's binding along its opening and hem, its knot buttons; a bow, a ribbon tie and appliqués on a top.
  binding: { garment: "M13 7L20 4Q24 8 28 4L35 7L40 44H8Z", part: "M20 4Q24 8 28 4L28.6 6Q24 10.5 19.4 6ZM23 8.6Q28 17 37.6 19.4L37.8 22Q27 19.8 21 9.4ZM8 41H40L40.4 45H7.6Z", lines: "" },
  knots: { garment: "M13 7L20 4Q24 8 28 4L35 7L40 44H8Z", part: "M24.0 12a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0M28.5 16.5a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0M33.5 19.5a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0", lines: "M24 9Q28 17 37 20" },
  bow: { garment: "M15 5Q24 11 33 5L43 13L38 20L35 18V44H13V18L10 20L5 13Z", part: "M24 15L15 10L15 20ZM24 15L33 10L33 20ZM23 16L19 25L21 25.6L24 17ZM25 16L29 25L27 25.6L24 17Z", lines: "M22.5 15a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0" },
  ribbonTie: { garment: "M15 5Q24 11 33 5L43 13L38 20L35 18V44H13V18L10 20L5 13Z", part: "M22 13H26V16H22ZM22.5 16L18 28L20.5 28.6L24 17ZM25.5 16L30 28L27.5 28.6L24 17Z", lines: "M22 14.5H26" },
  circle: { garment: "M15 5Q24 11 33 5L43 13L38 20L35 18V44H13V18L10 20L5 13Z", part: "M18 28a6 6 0 1 0 12 0a6 6 0 1 0 -12 0", lines: "M19.5 28a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0" },
  diamond: { garment: "M15 5Q24 11 33 5L43 13L38 20L35 18V44H13V18L10 20L5 13Z", part: "M24 20L31 28L24 36L17 28Z", lines: "M24 22L29 28L24 34L19 28Z" },
};
