import type { FabricId } from "@/types/fabric";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinDisplay, MannequinPose } from "@/types/garment3d";
import { GARMENT_KINDS } from "@/lib/constants";
import type { GarmentKind, StyleOptions } from "@/types/pattern";
import FabricSelector from "./FabricSelector";
import FabricSwatches from "./FabricSwatches";
import MannequinDisplayControls from "./MannequinDisplayControls";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type CustomizePanelProps = {
  kind: GarmentKind;
  onKind: (value: GarmentKind) => void;
  style: StyleOptions;
  fabricHex: string;
  material: FabricId;
  mannequinDisplay: MannequinDisplay;
  mannequinPose: MannequinPose;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onFabric: (hex: string) => void;
  onMaterial: (value: FabricId) => void;
  onMannequinDisplay: (value: MannequinDisplay) => void;
  onMannequinPose: (value: MannequinPose) => void;
};

export default function CustomizePanel({ kind, onKind, style, fabricHex, material, mannequinDisplay, mannequinPose, onMannequinDisplay, onMannequinPose, onMaterial, onChange, onFabric }: CustomizePanelProps) {
  const { customize: t, fitNames, necklineNames, measure } = useDictionary().studio;
  const { material: materialText, mannequin: mannequinText } = useDictionary().studio;

  return (
    <>
      <PanelSection title={t.garment}>
        <PillGroup value={kind} onChange={onKind} options={GARMENT_KINDS.map((value) => ({ value, label: t.kinds[value] }))} />
      </PanelSection>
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
            options={(["crew", "vneck"] as const).map((neck) => ({ value: neck, label: necklineNames[neck] }))}
          />
        </PanelSection>
      )}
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
      <PanelSection title={materialText.label}>
        <FabricSelector value={material} onChange={onMaterial} />
      </PanelSection>
      <PanelSection title={t.fabric}>
        <FabricSwatches value={fabricHex} onChange={onFabric} hint={t.fabricHint} names={t.fabricColors} />
      </PanelSection>
      <PanelSection title={mannequinText.label}>
        <MannequinDisplayControls display={mannequinDisplay} pose={mannequinPose} onDisplay={onMannequinDisplay} onPose={onMannequinPose} />
      </PanelSection>
    </>
  );
}
