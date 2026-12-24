import { CM_PER_YARD } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useStudioSettings } from "./useStudioSettings";

/** A length of fabric as a shop sells it: metres, or yards (up to the next eighth) when the studio is in inches. */
export function useFabricLength(lengthCm: number): { value: string; unitName: string } {
  const names = useDictionary().sewing.units, { units } = useStudioSettings();
  return units === "in"
    ? { value: (Math.ceil((lengthCm / CM_PER_YARD) * 8) / 8).toFixed(2), unitName: names.yards }
    : { value: (lengthCm / 100).toFixed(1), unitName: names.metres };
}
