import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type TeeHemSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A tee's hem: level, shirttail or high-low, and side slits left open above it (photo plan E1, D-54). */
export default function TeeHemSection({ style, onChange }: TeeHemSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <>
      <PanelSection title={t.hem}>
        <PillGroup
          value={style.hem ?? "straight"}
          onChange={(value) => onChange("hem", value)}
          options={(["straight", "shirttail", "highLow"] as const).map((hem) => ({ value: hem, label: t.hems[hem] }))}
        />
      </PanelSection>
      <PanelSection title={t.slits}>
        <PillGroup
          value={style.hasSideSlits ? "open" : "closed"}
          onChange={(value) => onChange("hasSideSlits", value === "open")}
          options={(["closed", "open"] as const).map((slit) => ({ value: slit, label: t.slitChoices[slit] }))}
        />
        <p className="mt-2 text-[13px] text-ink-3">{t.hemHint}</p>
      </PanelSection>
    </>
  );
}
