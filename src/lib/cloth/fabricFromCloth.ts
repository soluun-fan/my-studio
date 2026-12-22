import type { TeePhotoReading } from "@/types/ai";
import type { ClothField, FabricId } from "@/types/fabric";
import { CLOTH_PROFILES } from "./clothProfiles";
import { FABRIC_IDS } from "./fabricIds";

type ClothReading = Pick<TeePhotoReading, ClothField | "fabric">;
type Sureness = Pick<TeePhotoReading["fit"], "confidence" | "source">;

/** How much each property tells fabrics apart: knit or woven and the surface first, the eye's sense of stretch least. */
const FIELD_WEIGHTS: Record<ClothField, number> = { clothKind: 3, clothSurface: 2, clothWeight: 1.5, clothSheen: 1.5, clothDrape: 1, clothStretch: 1 };
/**
 * The fabric the reader named outright counts as one more property, as much as the surface: it settles close profiles. At 1 a
 * smooth matt woven named wool still went to poplin (ref photos 2026-12-22: 46/57 at 1, 49/57 at 2, same readings).
 */
const NAMED_WEIGHT = 2;

/** An answer counts as much as the reader was sure of it; one it could not see counts little. */
const surenessOf = ({ confidence, source }: Sureness) => (source === "guessed" ? 0.25 : { high: 1, medium: 0.6, low: 0.25 }[confidence]);

/**
 * The studio fabric a photo's cloth was read as (plan E4): the one whose profile (`CLOTH_PROFILES`) agrees with the most read
 * properties, each weighted by how much it tells fabrics apart and how sure the reader was. Ties go to the fabric first in the
 * picker (the everyday ones), so a vague reading lands on a common cloth.
 * `among`: the cloths to choose from, when the garment is not draped in all of them.
 */
export function fabricFromCloth(reading: ClothReading, among: readonly FabricId[] = FABRIC_IDS): FabricId {
  const fields = Object.keys(FIELD_WEIGHTS) as ClothField[];
  const scoreOf = (fabric: FabricId) => {
    const profile = CLOTH_PROFILES[fabric];
    const agreed = fields.reduce((sum, field) => sum + (profile[field].includes(reading[field].value) ? FIELD_WEIGHTS[field] * surenessOf(reading[field]) : 0), 0);
    return agreed + (reading.fabric.value === fabric ? NAMED_WEIGHT * surenessOf(reading.fabric) : 0);
  };
  return among.reduce((best, fabric) => (scoreOf(fabric) > scoreOf(best) ? fabric : best), among[0]);
}
