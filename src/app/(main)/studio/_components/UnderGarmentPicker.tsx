import { useId } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { UnderKind } from "@/types/drape";

type UnderGarmentPickerProps = { value: UnderKind | null; onChange: (value: UnderKind | null) => void };

/** What the top is worn over in the 3D preview: nothing, trousers or a skirt, draped first on the same body. */
export default function UnderGarmentPicker({ value, onChange }: UnderGarmentPickerProps) {
  const t = useDictionary().studio;
  const id = useId();
  return (
    <div className="absolute top-16 right-3 z-10 flex h-9 items-center gap-2 max-md:top-2 max-md:right-2 max-md:h-11 max-md:px-2 rounded-md border border-line bg-surface/90 px-3 text-[12px] backdrop-blur">
      <label htmlFor={id} className="font-semibold text-ink max-md:sr-only">{t.viewer.wornUnder}</label>
      <select id={id} value={value ?? "none"} onChange={(event) => onChange(event.target.value === "none" ? null : (event.target.value as UnderKind))}
        className="bg-transparent text-ink-2 outline-none">
        <option value="none">{t.viewer.wornNothing}</option>
        <option value="pants">{t.customize.kinds.pants}</option>
        <option value="skirt">{t.customize.kinds.skirt}</option>
      </select>
    </div>
  );
}
