import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentKind, StyleOptions } from "@/types/pattern";
import DressStyleSection from "./DressStyleSection";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

const TEE_NECKLINES = ["crew", "vneck"] as const;
const DRESS_NECKLINES = ["crew", "vneck", "scoop", "square", "boat", "offShoulder"] as const;

type GarmentShapeSectionProps = {
  kind: GarmentKind;
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** The shape choices of a garment drafted from the spec: fit, neckline (tee, dress), the dress's skirt and sash, seam allowance. */
export default function GarmentShapeSection({ kind, style, onChange }: GarmentShapeSectionProps) {
  const { customize: t, fitNames, necklineNames, measure } = useDictionary().studio;
  return (
    <>
      <PanelSection title={t.fit}>
        <PillGroup
          value={style.fit}
          onChange={(value) => onChange("fit", value)}
          options={(["slim", "regular", "oversized"] as const).map((fit) => ({ value: fit, label: fitNames[fit] }))}
        />
      </PanelSection>
      {(kind === "tee" || kind === "dress") && (
        <PanelSection title={t.neckline}>
          <PillGroup
            value={style.neckline}
            onChange={(value) => onChange("neckline", value)}
            options={(kind === "dress" ? DRESS_NECKLINES : TEE_NECKLINES).map((neck) => ({ value: neck, label: necklineNames[neck] }))}
          />
        </PanelSection>
      )}
      {kind === "dress" && <DressStyleSection style={style} onChange={onChange} />}
      <PanelSection title={t.seamAllowance}>
        <PillGroup
          value={style.seamAllowance}
          onChange={(value) => onChange("seamAllowance", value)}
          options={[
            { value: 1, label: `1.0 ${measure.unit}` },
            { value: 1.5, label: `1.5 ${measure.unit}` },
          ]}
        />
      </PanelSection>
    </>
  );
}
