import type { DeelPhotoReading } from "@/types/ai";
import type { DeelFit } from "@/types/deelPattern";

/** The fit the photo points to: a fitted waist → slim, a loose silhouette → loose; otherwise none. */
export function suggestedFit(reading: DeelPhotoReading | null): DeelFit | null {
  if (!reading) return null;
  if (reading.waist === "fitted" || reading.silhouette === "fitted") return "slim";
  if (reading.silhouette === "loose" || reading.waist === "loose") return "loose";
  if (reading.silhouette === "straight" || reading.silhouette === "a_line") return "regular";
  return null;
}
