import { LONG_SLEEVE_MIN_CM } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";

/** Title for the current garment, e.g. "Relaxed crew-neck tee" / "Сул дугуй захтай подволк". */
export function garmentTitle({ measurements, style }: GarmentSpec, text: Dictionary["studio"]["title"]): string {
  const garment = measurements.sleeve >= LONG_SLEEVE_MIN_CM ? text.garment.long : text.garment.short;
  return `${text.fit[style.fit]} ${text.neck[style.neckline]} ${garment}`;
}
