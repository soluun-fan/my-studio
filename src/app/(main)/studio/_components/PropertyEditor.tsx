import PanelSection from "@/components/workspace/PanelSection";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceFabrics } from "@/types/drape";
import type { FabricDye, FabricId, FabricPhysics, FabricTuning } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";
import FabricPropertySlider from "./FabricPropertySlider";
import FabricSelector from "./FabricSelector";
import PieceFabricSection from "./PieceFabricSection";

type PropertyEditorProps = {
  material: FabricId; dye: FabricDye; tuning?: FabricTuning;
  onMaterial: (material: FabricId) => void; onProperty: (key: keyof FabricPhysics, value: number) => void; onReset: () => void;
  /** The selected pattern piece, and the pieces cut from other fabrics. */
  pieces: { selected: PieceId | null; fabrics?: PieceFabrics; onFabric: (piece: PieceId, fabric: FabricId | null) => void };
};

const PROPERTIES = Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[];

/**
 * The right-hand column, laid out as CLO's: the Object Browser lists what the garment is made of, the Property Editor below shows
 * the selected fabric, its preset and its physical properties, which the drape uses as soon as they change.
 */
export default function PropertyEditor({ material, dye, tuning, onMaterial, onProperty, onReset, pieces }: PropertyEditorProps) {
  const t = useDictionary(), p = t.properties;
  const others = Object.entries(pieces.fabrics ?? {}).reduce<Partial<Record<FabricId, PieceId[]>>>((used, [piece, id]) => ({ ...used, [id]: [...(used[id] ?? []), piece as PieceId] }), {});
  const preset = FABRIC_PRESETS[material];
  return (
    <aside aria-label={p.label} className="flex min-h-0 flex-col overflow-y-auto border-l border-line bg-surface">
      <PanelSection title={p.objects} meta={p.fabrics}>
        <ul className="space-y-1 text-[13px]">
          <li aria-current="true" className="flex items-center gap-2 rounded-md bg-select/15 px-2 py-1.5 text-ink ring-1 ring-select/60">
            <span className="size-3.5 rounded-sm border border-line-strong" style={{ background: dye.hex }} aria-hidden />
            <span className="flex-1 truncate">{t.studio.material.names[material]}</span>
            {tuning && <span className="text-[11px] text-accent-strong">{p.tuned}</span>}
          </li>
          {(Object.entries(others) as [FabricId, PieceId[]][]).map(([id, used]) => (
            <li key={id} className="flex items-center gap-2 px-2 py-1.5 text-ink">
              <span className="size-3.5 rounded-sm border border-line-strong" style={{ background: dye.hex }} aria-hidden />
              <span className="flex-1 truncate">{t.studio.material.names[id]}</span>
              <span className="truncate text-[11px] text-ink-3">{p.usedBy} {used.map((piece) => t.pattern.pieces[piece]).join(", ")}</span>
            </li>
          ))}
          <li className="flex items-center gap-2 px-2 py-1.5 text-ink-3">
            <span className="size-3.5 rounded-sm border border-line-strong" style={{ background: dye.hex }} aria-hidden />
            <span className="flex-1 truncate">{p.bands}</span>
          </li>
        </ul>
      </PanelSection>
      {pieces.selected && <PieceFabricSection piece={pieces.selected} material={material} fabric={pieces.fabrics?.[pieces.selected]} onFabric={(fabric) => pieces.selected && pieces.onFabric(pieces.selected, fabric)} />}
      <PanelSection title={p.editor}>
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] text-ink-3">{p.preset}</p>
            <FabricSelector value={material} onChange={onMaterial} />
          </div>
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
