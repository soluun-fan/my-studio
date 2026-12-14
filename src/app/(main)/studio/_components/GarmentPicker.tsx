import { GARMENT_KINDS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentKind } from "@/types/pattern";
import PillGroup from "./PillGroup";

type GarmentPickerProps = { value: GarmentKind; onChange: (garment: GarmentKind) => void };

/** The studio's garment switch: tee, dress, skirt and trousers. */
export default function GarmentPicker({ value, onChange }: GarmentPickerProps) {
  const kinds = useDictionary().studio.customize.kinds;
  return <PillGroup value={value} onChange={onChange} options={GARMENT_KINDS.map((garment) => ({ value: garment, label: kinds[garment] }))} />;
}
