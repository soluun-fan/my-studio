import type { DeelPhotoReading } from "@/types/ai";
import type { DeelColours } from "@/types/deelPattern";

const UNDYED: DeelColours = { main: "#d8c9a8", accent: null };

/**
 * The fabric colours for the 3D deel and the pieces: the colours measured from the photo's pixels, else the AI's
 * `primaryColor` (when it is a real "#rrggbb"), else undyed linen.
 */
export function deelColoursOf(sampled: DeelColours | null, reading: DeelPhotoReading | null): DeelColours {
  if (sampled) return sampled;
  const named = reading?.primaryColor ?? "";
  return /^#[0-9a-f]{6}$/i.test(named) ? { main: named, accent: null } : UNDYED;
}
