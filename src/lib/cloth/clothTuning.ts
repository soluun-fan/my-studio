import type { TeePhotoReading } from "@/types/ai";
import type { FabricId, PhotoTuning } from "@/types/fabric";
import { CLOTH_PROFILES } from "./clothProfiles";
import { FABRIC_PRESETS } from "./fabricPresets";
import { FABRIC_TUNING_RANGES } from "./fabricTuningRanges";

type ClothReading = Pick<TeePhotoReading, "clothWeight" | "clothDrape">;

/** A typical weight (g/m²) for each weight a photo may show: crêpe de chine-ish, shirting, jersey to flannel, jeans. */
const WEIGHT_GSM = { sheer: 40, light: 110, medium: 190, heavy: 330 } as const;
/** Hang from fluid to stiff; each step from the fabric's nearest own hang moves bending length 15 % (stiffness goes as its cube). */
const DRAPE_LEVEL: Record<string, number> = { fluid: 0, soft: 1, stiff: 2 };
const BEND_PER_STEP = 1.15;
/** A photo only nudges a fabric: its weight at most this far either way, so the preset's character (and its drape) stays. */
const MOST_WEIGHT_CHANGE = 1.4;

const isSure = ({ confidence, source }: Pick<TeePhotoReading["fit"], "confidence" | "source">) => source === "detected" && confidence !== "low";
const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const rounded = (value: number, digits: number) => Number(value.toFixed(digits));
/** A preset past the sliders' range (tulle's 10 g/m², suede's 815) is left as measured: clamping it would change it a lot. */
const isInRange = (value: number, { min, max }: { min: number; max: number }) => value >= min && value <= max;

/**
 * Property Editor tuning for a fabric picked from a photo (plan E4), when the photo clearly shows a weight or hang the fabric's
 * profile does not have (a heavy satin, a stiff silk): weight moves towards the read one, at most 1.4× either way, and bending
 * length 15 % a step of hang. Nothing when the fabric already fits what was read. Inside `FABRIC_TUNING_RANGES`, as the server checks.
 */
export function clothTuning(fabric: FabricId, reading: ClothReading): PhotoTuning | undefined {
  const preset = FABRIC_PRESETS[fabric], profile = CLOTH_PROFILES[fabric], tuning: PhotoTuning = {};
  const weight = reading.clothWeight, drape = reading.clothDrape;
  if (isSure(weight) && !profile.clothWeight.includes(weight.value) && isInRange(preset.gsm, FABRIC_TUNING_RANGES.gsm)) {
    const { min, max, digits } = FABRIC_TUNING_RANGES.gsm;
    const gsm = within(WEIGHT_GSM[weight.value], preset.gsm / MOST_WEIGHT_CHANGE, preset.gsm * MOST_WEIGHT_CHANGE);
    tuning.gsm = rounded(within(gsm, min, max), digits);
  }
  if (isSure(drape) && !profile.clothDrape.includes(drape.value) && isInRange(preset.bendingLengthCm, FABRIC_TUNING_RANGES.bendingLengthCm)) {
    const { min, max, digits } = FABRIC_TUNING_RANGES.bendingLengthCm, read = DRAPE_LEVEL[drape.value];
    const nearest = profile.clothDrape.map((own) => DRAPE_LEVEL[own]).reduce((best, level) => (Math.abs(level - read) < Math.abs(best - read) ? level : best));
    tuning.bendingLengthCm = rounded(within(preset.bendingLengthCm * BEND_PER_STEP ** (read - nearest), min, max), digits);
  }
  return Object.keys(tuning).length > 0 ? tuning : undefined;
}
