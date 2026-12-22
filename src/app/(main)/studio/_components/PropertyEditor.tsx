import type { ReactNode } from "react";
import PanelSection from "@/components/workspace/PanelSection";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceFabrics } from "@/types/drape";
import type { FabricDye, FabricId, FabricPhysics, FabricTuning } from "@/types/fabric";
import StudioSettingsSection from "./StudioSettingsSection";
import type { ClothPieceId } from "@/types/freePiece";
import { isAddedPartId } from "@/lib/pattern/isAddedPartId";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import ObjectBrowserTabs from "./ObjectBrowserTabs";
import FabricPropertySlider from "./FabricPropertySlider";
import FabricContactSection from "./FabricContactSection";
import FabricLibrary from "./FabricLibrary";
import FabricSwatch from "./FabricSwatch";
import FabricDyeSection from "./FabricDyeSection";
import PrintLayoutSection from "./PrintLayoutSection";
import PieceFabricSection from "./PieceFabricSection";

type PropertyEditorProps = {
  /** The Object Browser's other lists (A5): the garments worn (outfit), the pattern pieces, the sewing. */
  browser?: { garments: ReactNode; pieces: ReactNode; sewing?: ReactNode };
  /** What is selected and its properties (A6), at the top of the Property Editor. */
  selection?: ReactNode;
  material: FabricId; dye: FabricDye; tuning?: FabricTuning;
  /** The garment's colour and print changed (D-72); the parts' and the selected piece's own, as a section (`PartColoursPanel`). */
  onDye: (change: Partial<FabricDye>) => void; piecePrint?: ReactNode;
  onMaterial: (material: FabricId) => void; onProperty: (key: keyof FabricTuning, value: number) => void; onReset: () => void;
  /** The selected piece (drafted or drawn), the pieces cut from other fabrics and their colours (shown, not picked here). */
  pieces: {
    selected: ClothPieceId | null; fabrics?: PieceFabrics; onFabric: (piece: ClothPieceId, fabric: FabricId | null) => void;
    colours: Partial<Record<FabricId, string>>;
    /** A piece's name on screen (a generated part has its own). */
    nameOf: (piece: ClothPieceId) => string;
  };
};

const PROPERTIES = Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[];

/**
 * The right-hand column, laid out as CLO's: the Object Browser lists what the garment is made of, the Property Editor below shows
 * the selected fabric, its preset and its physical properties, which the drape uses as soon as they change.
 */
export default function PropertyEditor({ browser, selection, material, dye, onDye, piecePrint, tuning, onMaterial, onProperty, onReset, pieces }: PropertyEditorProps) {
  const t = useDictionary(), p = t.properties;
  const others = Object.entries(pieces.fabrics ?? {}).reduce<Partial<Record<FabricId, ClothPieceId[]>>>((used, [piece, id]) => (id ? { ...used, [id]: [...(used[id] ?? []), piece as ClothPieceId] } : used), {});
  const preset = FABRIC_PRESETS[material];
  const { selected } = pieces, drafted = selected && !isFreePieceId(selected) && !isAddedPartId(selected) ? selected : null;
  const fabrics = (
    <ul className="space-y-1 p-2 text-[13px]">
      <li aria-current="true" className="flex items-center gap-2 rounded-md bg-select/15 px-2 py-1.5 text-ink ring-1 ring-select/60">
        <FabricSwatch weave={preset.weave} dye={dye} />
        <span className="flex-1 truncate">{t.studio.material.names[material]}</span>
        {tuning && <span className="text-[11px] text-accent-strong">{p.tuned}</span>}
      </li>
      {(Object.entries(others) as [FabricId, ClothPieceId[]][]).map(([id, used]) => (
        <li key={id} className="flex items-center gap-2 px-2 py-1.5 text-ink">
          <FabricSwatch weave={FABRIC_PRESETS[id].weave} dye={{ ...dye, hex: pieces.colours[id] ?? dye.hex }} />
          <span className="flex-1 truncate">{t.studio.material.names[id]}</span>
          <span className="truncate text-[11px] text-ink-3">{p.usedBy} {used.map(pieces.nameOf).join(", ")}</span>
        </li>
      ))}
      <li className="flex items-center gap-2 px-2 py-1.5 text-ink-3">
        <FabricSwatch weave="rib" dye={{ ...dye, print: "plain" }} />
        <span className="flex-1 truncate">{p.bands}</span>
      </li>
    </ul>
  );
  const b = t.browser;
  const tabs = [
    { id: "garments", label: b.tabs.garments, content: browser?.garments ?? null }, { id: "fabrics", label: b.tabs.fabrics, content: fabrics },
    { id: "pieces", label: b.tabs.pieces, content: browser?.pieces ?? null },
    ...(browser?.sewing ? [{ id: "sewing", label: b.tabs.sewing, content: browser.sewing }] : []),
  ];
  return (
    <aside aria-label={p.label} className="flex min-h-0 flex-col overflow-y-auto border-l border-line bg-surface">
      <PanelSection title={p.objects}>
        <div className="-mx-3 -mb-3"><ObjectBrowserTabs tabs={tabs} label={b.label} /></div>
      </PanelSection>
      {selection}
      {drafted && <PieceFabricSection label={pieces.nameOf(drafted)} material={material} fabric={pieces.fabrics?.[drafted]} onFabric={(fabric) => pieces.onFabric(drafted, fabric)} />}
      {piecePrint}
      <PanelSection title={p.editor}>
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] text-ink-3">{p.preset}</p>
            <FabricLibrary value={material} dye={dye} onChange={onMaterial} hasNames />
          </div>
          <FabricDyeSection dye={dye} onDye={onDye} />
          <PrintLayoutSection />
        </div>
      </PanelSection>
      {/* The fabric's physics, contact and render look: for those who tune cloth, folded away until asked for. */}
      <PanelSection title={p.advanced} meta={tuning ? p.tuned : undefined} defaultOpen={false}>
        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase" title={p.hint}>{p.physics}</p>
              {tuning && <button type="button" onClick={onReset} className="text-[12px] text-accent-strong hover:underline">{p.reset}</button>}
            </div>
            {PROPERTIES.map((key) => (
              <FabricPropertySlider key={key} property={key} label={p.names[key]} value={tuning?.[key] ?? preset[key]} isEdited={tuning?.[key] !== undefined} onChange={(value) => onProperty(key, value)} />
            ))}
          </div>
          <FabricContactSection preset={preset} tuning={tuning} onChange={onProperty} />
        </div>
      </PanelSection>
      <StudioSettingsSection />
    </aside>
  );
}
