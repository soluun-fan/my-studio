import type { DeelPhotoReading } from "@/types/ai";

export type CoverageStatus = "covered" | "adjusted" | "missing" | "unclear";
export type CoverageRow = { field: Exclude<keyof DeelPhotoReading, "isDeel" | "summaryMn" | "confidence" | "primaryColor">; values: string[]; status: CoverageStatus };

/** Feature values the OYU women's deel draft actually contains (docs/drafting/deel.md). */
const COVERED: Partial<Record<CoverageRow["field"], string[]>> = {
  style: ["women_traditional"],
  silhouette: ["straight", "a_line"],
  length: ["ankle", "mid_calf", "knee", "above_knee"],
  collar: ["stand"],
  opening: ["side_enger"],
  sleeves: ["cut_in_one"],
  cuff: ["plain", "band"],
  waist: ["sash", "loose"],
};

/** Values that the fit choice picks up from the photo instead (fitted waist → slim, loose → loose). */
const ADJUSTED: Partial<Record<CoverageRow["field"], string[]>> = { silhouette: ["fitted", "loose"], waist: ["fitted"] };

/**
 * Sorts each feature Claude read into: in the pattern, set by the fit choice, not in this pattern (the user adds it),
 * or not visible. Fastenings and decorations are never drafted by this method.
 */
export function readingCoverage(reading: DeelPhotoReading): CoverageRow[] {
  const fields: CoverageRow["field"][] = ["style", "silhouette", "length", "collar", "opening", "closure", "sleeves", "cuff", "waist"];
  const rows = fields.map((field): CoverageRow => {
    const value = reading[field] as string;
    if (value === "unclear") return { field, values: [value], status: "unclear" };
    if (ADJUSTED[field]?.includes(value)) return { field, values: [value], status: "adjusted" };
    return { field, values: [value], status: COVERED[field]?.includes(value) ? "covered" : "missing" };
  });
  const decorations = reading.decorations.filter((item) => item !== "none");
  if (decorations.length > 0) rows.push({ field: "decorations", values: decorations, status: "missing" });
  return rows;
}
