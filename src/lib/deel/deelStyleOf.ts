import type { DeelPhotoReading } from "@/types/ai";
import type { DeelColours, DeelStyle } from "@/types/deelPattern";
import { deelDesignOf } from "./deelDesignOf";

const TRIMMED: DeelPhotoReading["decorations"] = ["piping", "contrast_trim", "brocade"];

/**
 * A photo's deel style: the pattern's design (`deelDesignOf`), a fitted waist or sash, the named length, and the trim colour
 * measured in the photo when the AI sees trim (or a band cuff) on it. Null without a deel in the photo.
 */
export function deelStyleOf(reading: DeelPhotoReading, colours: DeelColours | null): DeelStyle | null {
  if (!reading.isDeel) return null;
  const hasTrim = reading.cuff === "band" || reading.decorations.some((decoration) => TRIMMED.includes(decoration));
  return {
    ...deelDesignOf(reading),
    fitted: reading.silhouette === "fitted" || reading.waist === "fitted",
    sash: reading.waist === "sash",
    length: reading.length === "unclear" ? null : reading.length,
    trimHex: hasTrim ? (colours?.accent ?? null) : null,
  };
}
