import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type TeeHemSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A tee's hem (D-52): level, shirttail or high-low, and the side seams left open above it as slits or sewn to the hem. */
export default function TeeHemSection({ style, onChange }: TeeHemSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <PanelSection title={t.hem} hint={t.hemHint}>
      <PillGroup
        value={style.hem ?? "straight"}
        onChange={(value) => onChange("hem", value === "straight" ? undefined : value)}
        options={(["straight", "shirttail", "highLow"] as const).map((hem) => ({ value: hem, label: t.hems[hem] }))}
      />
      <div className="mt-2">
        <PillGroup
          value={style.hasSideSlits ? "open" : "closed"}
          onChange={(value) => onChange("hasSideSlits", value === "open" ? true : undefined)}
          options={(["closed", "open"] as const).map((slit) => ({ value: slit, label: t.slits[slit] }))}
        />
      </div>
    </PanelSection>
  );
}
