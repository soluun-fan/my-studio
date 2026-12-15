import PanelSection from "@/components/workspace/PanelSection";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId, FabricPhysics, FabricTuning } from "@/types/fabric";
import FabricPropertySlider from "./FabricPropertySlider";
import FabricSelector from "./FabricSelector";

type PropertyEditorProps = {
  objects?: React.ReactNode; onColor?: (hex: string) => void;
  material: FabricId; dye: FabricDye; tuning?: FabricTuning;
  onMaterial: (material: FabricId) => void; onProperty: (key: keyof FabricPhysics, value: number) => void; onReset: () => void;
};

const PROPERTIES = Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[];

/**
 * The right-hand column, laid out as CLO's: the Object Browser lists what the garment is made of, the Property Editor below shows
 * the selected fabric, its preset and its physical properties, which the drape uses as soon as they change.
 */
export default function PropertyEditor({ material, dye, tuning, onMaterial, onProperty, onReset, objects, onColor }: PropertyEditorProps) {
  const t = useDictionary(), p = t.properties;
  const preset = FABRIC_PRESETS[material];
  return (
    <aside aria-label={p.label} className="flex min-h-0 flex-col overflow-y-auto border-l border-line bg-surface">
      <PanelSection title={p.objects} meta={p.fabrics}>
        {objects ?? <p className="text-xs text-ink-2">{t.studio.material.names[material]}</p>}
      </PanelSection>
      <PanelSection title={p.editor}>
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] text-ink-3">{p.preset}</p>
            <FabricSelector value={material} onChange={onMaterial} />
          </div>
          {onColor && <label className="flex items-center justify-between text-xs text-ink-2">{t.tools.color}<input type="color" value={dye.hex} onChange={(e) => onColor(e.target.value)} className="h-7 w-10" /></label>}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{p.physics}</p>
              {tuning && <button type="button" onClick={onReset} className="text-[12px] text-accent-strong hover:underline">{p.reset}</button>}
            </div>
            {PROPERTIES.map((key) => (
              <FabricPropertySlider key={key} property={key} label={p.names[key]} value={tuning?.[key] ?? preset[key]} isEdited={tuning?.[key] !== undefined} onChange={(value) => onProperty(key, value)} />
            ))}
            <p className="text-[11px] leading-relaxed text-ink-3">{p.hint}</p>
          </div>
        </div>
      </PanelSection>
    </aside>
  );
}
