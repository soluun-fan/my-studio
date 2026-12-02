import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import FabricSwatches from "./FabricSwatches";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type CustomizePanelProps = {
  style: StyleOptions;
  fabricHex: string;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onFabric: (hex: string) => void;
};

export default function CustomizePanel({ style, fabricHex, onChange, onFabric }: CustomizePanelProps) {
  const { customize: t, fitNames, necklineNames, measure } = useDictionary().studio;

  return (
    <>
      <PanelSection title={t.garment}>
        <p className="rounded-md bg-surface-2 px-4 py-3 text-[13px] font-semibold text-ink">{t.garmentName}</p>
      </PanelSection>
      <PanelSection title={t.fit}>
        <PillGroup
          value={style.fit}
          onChange={(value) => onChange("fit", value)}
          options={(["slim", "regular", "oversized"] as const).map((fit) => ({ value: fit, label: fitNames[fit] }))}
        />
      </PanelSection>
      <PanelSection title={t.neckline}>
        <PillGroup
          value={style.neckline}
          onChange={(value) => onChange("neckline", value)}
          options={(["crew", "vneck"] as const).map((neck) => ({ value: neck, label: necklineNames[neck] }))}
        />
      </PanelSection>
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
      <PanelSection title={t.fabric}>
        <FabricSwatches value={fabricHex} onChange={onFabric} hint={t.fabricHint} />
      </PanelSection>
    </>
  );
}
