import type { ReactNode } from "react";
import PanelSection from "@/components/workspace/PanelSection";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceFabrics } from "@/types/drape";
import { fabricLookOfPreset } from "@/lib/cloth/fabricLookOfPreset";
import type { FabricDye, FabricId, FabricLook, FabricLooks, FabricPhysics, FabricTuning, FabricUpload } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import type { MannequinSettings } from "@/types/garment3d";
import { usePieceEdgeNames } from "../_features/usePieceEdgeNames";
import type { ClothPieceId, FreePiece } from "@/types/freePiece";
import type { PieceContact, PieceContacts } from "@/types/layers";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import PieceContactSection from "./PieceContactSection";
import ObjectBrowserTabs from "./ObjectBrowserTabs";
import FabricPropertySlider from "./FabricPropertySlider";
import FabricContactSection from "./FabricContactSection";
import FabricLibrary from "./FabricLibrary";
import FabricLookSection from "./FabricLookSection";
import FabricSwatch from "./FabricSwatch";
import FabricUploadField from "./FabricUploadField";
import PieceFabricSection from "./PieceFabricSection";

type PropertyEditorProps = {
  /** The Object Browser's other lists (A5): the garments worn (outfit), the pattern pieces, the colourways. */
  browser?: { garments: ReactNode; pieces: ReactNode; colourways: ReactNode; sewing?: ReactNode };
  /** What is selected and its properties (A6), at the top of the Property Editor. */
  selection?: ReactNode;
  material: FabricId; dye: FabricDye; tuning?: FabricTuning;
  onMaterial: (material: FabricId) => void; onProperty: (key: keyof FabricTuning, value: number) => void; onReset: () => void;
  /** Each fabric's look set by hand (render only), changed for the fabric shown. */
  looks: { all: FabricLooks; onChange: (key: keyof FabricLook, value: number) => void; onReset: () => void; onUpload: (upload: FabricUpload | undefined) => void };
  /** The selected piece (drafted or drawn, `drawn` names the latter), the pieces cut from other fabrics, and each piece's layer. */
  pieces: {
    selected: ClothPieceId | null; drawn?: FreePiece[]; onDrawn?: (piece: FreePiece["id"], change: { dressedLast?: boolean }) => void; fabrics?: PieceFabrics; onFabric: (piece: ClothPieceId, fabric: FabricId | null) => void;
    contacts?: PieceContacts; onContact: (piece: ClothPieceId, change: PieceContact) => void;
    /** Particle distance per piece (mm, D1, `GarmentSpec.pieceParticles`); null puts a piece back to the garment's own. */
    particles?: { all?: GarmentSpec["pieceParticles"]; onChange: (piece: ClothPieceId, mm: number | null) => void };
    colours: Partial<Record<FabricId, string>>; onColour: (fabric: FabricId, hex: string) => void;
    /** The garment and avatar, to name the selected piece's edges as the 3D garment does (elastic, D5). */
    design: { spec: GarmentSpec; mannequin: MannequinSettings };
    /** Every piece of the garment (drafted and drawn), to glue the selected one to. */
    all: { id: ClothPieceId; name?: string }[];
  };
};

const PROPERTIES = Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[];

/**
 * The right-hand column, laid out as CLO's: the Object Browser lists what the garment is made of, the Property Editor below shows
 * the selected fabric, its preset and its physical properties, which the drape uses as soon as they change.
 */
export default function PropertyEditor({ browser, selection, material, dye, tuning, onMaterial, onProperty, onReset, pieces, looks }: PropertyEditorProps) {
  const t = useDictionary(), p = t.properties;
  const others = Object.entries(pieces.fabrics ?? {}).reduce<Partial<Record<FabricId, ClothPieceId[]>>>((used, [piece, id]) => (id ? { ...used, [id]: [...(used[id] ?? []), piece as ClothPieceId] } : used), {});
  const preset = FABRIC_PRESETS[material];
  const nameOf = (piece: ClothPieceId) => (isFreePieceId(piece) ? pieces.all.find(({ id }) => id === piece)?.name ?? piece : t.pattern.pieces[piece]);
  // A linked mirror (B7) follows its source's setting, so only a source piece offers it.
  const drawnPiece = pieces.drawn?.find(({ id, mirror }) => id === pieces.selected && !mirror);
  const { selected } = pieces, edges = usePieceEdgeNames(pieces.design.spec, pieces.design.mannequin, selected);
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
          <input type="color" value={pieces.colours[id] ?? dye.hex} onChange={(event) => pieces.onColour(id, event.target.value)} aria-label={p.colour.replace("{name}", t.studio.material.names[id])} className="size-5 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0" />
          <span className="truncate text-[11px] text-ink-3">{p.usedBy} {used.map(nameOf).join(", ")}</span>
        </li>
      ))}
      <li className="flex items-center gap-2 px-2 py-1.5 text-ink-3">
        <FabricSwatch weave="rib" dye={{ ...dye, print: "plain" }} />
        <span className="flex-1 truncate">{p.bands}</span>
      </li>
    </ul>
  );
  const b = t.browser, later = { content: null, disabledHint: b.notYet };
  const tabs = [
    { id: "garments", label: b.tabs.garments, content: browser?.garments ?? null }, { id: "fabrics", label: b.tabs.fabrics, content: fabrics },
    { id: "pieces", label: b.tabs.pieces, content: browser?.pieces ?? null }, { id: "colourways", label: b.tabs.colourways, content: browser?.colourways ?? null },
    browser?.sewing ? { id: "sewing", label: b.tabs.sewing, content: browser.sewing } : { id: "sewing", label: b.tabs.sewing, ...later },
  ];
  return (
    <aside aria-label={p.label} className="flex min-h-0 flex-col overflow-y-auto border-l border-line bg-surface">
      <PanelSection title={p.objects}>
        <div className="-mx-3 -mb-3"><ObjectBrowserTabs tabs={tabs} label={b.label} /></div>
      </PanelSection>
      {selection}
      {selected && <PieceFabricSection label={nameOf(selected)} material={material} fabric={pieces.fabrics?.[selected]} onFabric={(fabric) => pieces.onFabric(selected, fabric)} />}
      {selected && <PieceContactSection key={selected} piece={selected} label={pieceLabel({ id: selected, name: pieces.drawn?.find(({ id }) => id === selected)?.name }, t.pattern.pieces)}
        contact={pieces.contacts?.[selected]} particles={pieces.particles && { mm: pieces.particles.all?.[selected], onChange: (mm) => pieces.particles!.onChange(selected, mm) }}
        dressedLast={drawnPiece && pieces.onDrawn && { isOn: Boolean(drawnPiece.dressedLast), onChange: (isOn) => pieces.onDrawn!(drawnPiece.id, { dressedLast: isOn || undefined }) }} edges={edges} others={pieces.all.filter(({ id }) => id !== selected)} onChange={(change) => pieces.onContact(selected, change)} />}
      <PanelSection title={p.editor}>
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] text-ink-3">{p.preset}</p>
            <FabricLibrary value={material} dye={dye} onChange={onMaterial} />
          </div>
          <FabricUploadField upload={looks.all[material]?.upload} onUpload={looks.onUpload} />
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
          <FabricLookSection look={fabricLookOfPreset(preset, looks.all[material])} isEdited={Boolean(looks.all[material])} onChange={looks.onChange} onReset={looks.onReset} />
        </div>
      </PanelSection>
    </aside>
  );
}
