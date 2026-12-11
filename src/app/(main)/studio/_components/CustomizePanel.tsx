import type { FabricDye, FabricId } from "@/types/fabric";
import type { Colourways } from "@/types/colourways";
import Link from "next/link";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { GarmentKind, StyleOptions } from "@/types/pattern";
import FabricSelector from "./FabricSelector";
import FabricSwatches from "./FabricSwatches";
import GarmentPicker from "./GarmentPicker";
import MannequinDisplayControls from "./MannequinDisplayControls";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";
import PrintPicker from "./PrintPicker";
import ColourwayPicker from "./ColourwayPicker";
import DressStyleSection from "./DressStyleSection";

const TEE_NECKLINES = ["crew", "vneck"] as const;
const DRESS_NECKLINES = ["crew", "vneck", "scoop", "square", "boat", "offShoulder"] as const;

type CustomizePanelProps = {
  kind: GarmentKind;
  onKind: (value: GarmentKind) => void;
  style: StyleOptions;
  dye: FabricDye;
  colourways: Colourways;
  material: FabricId;
  mannequin: MannequinSettings;
  look: MannequinLook;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onDye: (change: Partial<FabricDye>) => void;
  onMaterial: (value: FabricId) => void;
  onMannequin: (change: Partial<MannequinSettings>) => void;
  onLook: (look: MannequinLook) => void;
};

export default function CustomizePanel({ kind, onKind, style, dye, colourways, material, mannequin, look, onMannequin, onLook, onMaterial, onChange, onDye }: CustomizePanelProps) {
  const { customize: t, fitNames, necklineNames, measure } = useDictionary().studio;
  const { material: materialText, mannequin: mannequinText } = useDictionary().studio;
  const construction = useDictionary().studio.construction;

  return (
    <>
      <PanelSection title={t.garment}>
        <GarmentPicker value={kind} onChange={onKind} />
        <Link href="/studio?construction=ruffle" className="mt-3 block text-sm text-ink-2 underline">{construction.open}</Link>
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
      <PanelSection title={materialText.label}>
        <FabricSelector value={material} onChange={onMaterial} />
      </PanelSection>
      <PanelSection title={t.colourways}>
        <ColourwayPicker colourways={colourways} />
      </PanelSection>
      <PanelSection title={t.fabric}>
        <FabricSwatches value={dye.hex} onChange={(hex) => onDye({ hex })} names={t.fabricColors} ownColor={t.ownColor} />
      </PanelSection>
      <PanelSection title={t.print}>
        <PrintPicker dye={dye} onPick={(print) => onDye({ print })} />
        {dye.print !== "plain" && (
          <div className="mt-3">
            <p className="mb-2 text-[12px] text-ink-3">{t.printColor}</p>
            <FabricSwatches value={dye.printHex} onChange={(printHex) => onDye({ printHex })} names={t.fabricColors} ownColor={t.ownColor} />
          </div>
        )}
        <p className="mt-2 text-[13px] text-ink-3">{t.fabricHint}</p>
      </PanelSection>
      <PanelSection title={mannequinText.label}>
        <MannequinDisplayControls needsLegs={kind === "pants"} mannequin={mannequin} look={look} onChange={onMannequin} onLook={onLook} />
      </PanelSection>
    </>
  );
}
