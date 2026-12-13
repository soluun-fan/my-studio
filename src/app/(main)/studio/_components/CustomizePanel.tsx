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
import PrintPicker from "./PrintPicker";
import ColourwayPicker from "./ColourwayPicker";
import GarmentShapeSection from "./GarmentShapeSection";


type CustomizePanelProps = {
  kind: GarmentKind;
  onKind: (value: GarmentKind) => void;
  /** The garment's shape choices; left out for the deel. */
  style?: StyleOptions;
  dye: FabricDye;
  colourways: Colourways;
  material: FabricId;
  mannequin: MannequinSettings;
  look: MannequinLook;
  onChange?: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onDye: (change: Partial<FabricDye>) => void;
  onMaterial: (value: FabricId) => void;
  onMannequin: (change: Partial<MannequinSettings>) => void;
  onLook: (look: MannequinLook) => void;
};

export default function CustomizePanel({ kind, onKind, style, dye, colourways, material, mannequin, look, onMannequin, onLook, onMaterial, onChange, onDye }: CustomizePanelProps) {
  const { customize: t } = useDictionary().studio;
  const { material: materialText, mannequin: mannequinText } = useDictionary().studio;
  const construction = useDictionary().studio.construction;

  return (
    <>
      <PanelSection title={t.garment}>
        <GarmentPicker value={kind} onChange={onKind} />
        <Link href="/studio?construction=ruffle" className="mt-3 block text-sm text-ink-2 underline">{construction.open}</Link>
      </PanelSection>
      {/* The deel is drafted from its own form: no fit, neckline or seam allowance to choose here. */}
      {style && onChange && kind !== "deel" && <GarmentShapeSection kind={kind} style={style} onChange={onChange} />}
      <PanelSection title={materialText.label}>
        <FabricSelector value={material} onChange={onMaterial} isKnitPattern={kind !== "deel"} />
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
