import { LONG_SLEEVE_MIN_CM } from "@/lib/constants";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";

/** Title for the current garment, e.g. "Relaxed crew-neck tee" / "Сул дугуй захтай подволк" / "Сул юбка". */
export function garmentTitle(spec: GarmentSpec, text: Dictionary["studio"]["title"]): string {
  const { measurements, style } = spec;
  const kind = garmentKind(spec);
  if (kind !== "tee") return `${text.fit[style.fit]} ${text.kind[kind]}`;
  const garment = measurements.sleeve >= LONG_SLEEVE_MIN_CM ? text.garment.long : text.garment.short;
  return `${text.fit[style.fit]} ${text.neck[style.neckline]} ${garment}`;
}
