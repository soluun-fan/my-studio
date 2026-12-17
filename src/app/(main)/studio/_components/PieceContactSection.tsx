import { useId } from "react";
import PanelSection from "@/components/workspace/PanelSection";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact } from "@/types/layers";
import { usePieceLayerCommand } from "../_features/usePieceLayerCommand";
import { usePieceStateCommands } from "../_features/usePieceStateCommands";
import PieceElasticList from "./PieceElasticList";
import PieceGlueList from "./PieceGlueList";
import PieceTackList from "./PieceTackList";
import PieceShrinkageSlider from "./PieceShrinkageSlider";
import PieceStrengthenField from "./PieceStrengthenField";
import PropertyRangeField from "./PropertyRangeField";
import PieceStateChoice from "./PieceStateChoice";
import PieceDressedLastField from "./PieceDressedLastField";
import { DRAPE_FINE_DISTANCE } from "@/lib/constants";
import { PIECE_PARTICLE_RANGE } from "@/lib/pattern/pieceParticleRange";

/** `particles`: its particle distance (mm, D1), a pattern setting kept in the spec; absent = the garment's own. */
type PieceContactSectionProps = { piece: ClothPieceId; label: string; contact?: PieceContact; particles?: { mm?: number; onChange: (mm: number | null) => void }; /** A drawn piece only: dressed over the garment (`FreePiece.dressedLast`). */ dressedLast?: { isOn: boolean; onChange: (isOn: boolean) => void }; /** The piece's edges as the 3D garment names them; null until known. */ edges: string[] | null; /** The garment's other pieces, to glue this one to. */ others: { id: ClothPieceId; name?: string }[]; onChange: (change: PieceContact) => void };

const LAYERS = Array.from({ length: 10 }, (_, layer) => layer);
/** mm, as `pieceContactsSchema` allows, in half-millimetre steps. */
const THICKEST = 5, STEP = 0.5;
/** Pa, as `pieceContactsSchema` allows (CLO's Pressure, D7). */
const MOST_PRESSURE = 50;
/** The finished drape's own particle distance (mm), shown until the piece has one of its own. */
const OWN_MM = DRAPE_FINE_DISTANCE * 1000;

/**
 * The selected piece's simulation settings. Its contact with other cloth (CLO's Layer and Additional Thickness – Collision, D3):
 * where pieces of two layers meet, the higher one stays outside; extra thickness keeps other cloth further off it (a padded or
 * quilted piece). Its Shrinkage Weft / Warp (D6), Pressure (D7: pushes it out along its face, so a piece sewn at its edges
 * puffs up) and its state, Normal / Freeze / Deactivate / Solidify (D2).
 */
export default function PieceContactSection({ piece, label, contact, particles, dressedLast, edges, others, onChange }: PieceContactSectionProps) {
  const p = useDictionary().properties;
  const layerId = useId(), thicknessId = useId();
  const layer = contact?.layer ?? 0, thickness = contact?.thicknessMm ?? 0;
  usePieceLayerCommand(layer, (next) => onChange({ layer: next }));
  usePieceStateCommands(contact?.state, (state) => onChange({ state }));
  const pressure = contact?.pressurePa ?? 0;
  return (
    <PanelSection title={p.contact} meta={label} hint={`${p.contactHint} ${p.stateHint}`} defaultOpen={false}>
      <div className="space-y-3">
        {dressedLast && <PieceDressedLastField isOn={dressedLast.isOn} onChange={dressedLast.onChange} />}
        <div className="flex items-center justify-between gap-2 text-[12px]">
          <label htmlFor={layerId} className="text-ink-2">{p.layer}</label>
          <select id={layerId} value={layer} onChange={(event) => onChange({ layer: Number(event.target.value) })}
            className={`rounded-md border border-line-strong bg-surface-2 px-2 py-1 tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-accent ${layer > 0 ? "font-semibold text-accent-strong" : "text-ink"}`}>
            {LAYERS.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-2 text-[12px]">
            <label htmlFor={thicknessId} className="text-ink-2">{p.thickness}</label>
            <output htmlFor={thicknessId} className={`tabular-nums ${thickness > 0 ? "font-semibold text-accent-strong" : "text-ink"}`}>{thickness}</output>
          </div>
          <input id={thicknessId} type="range" min={0} max={THICKEST} step={STEP} value={thickness} aria-valuetext={`${thickness} mm`}
            onChange={(event) => onChange({ thicknessMm: Number(event.target.value) })} className="w-full accent-[var(--accent)]" />
        </div>
        <PieceShrinkageSlider label={p.shrinkWeft} value={contact?.weftPct} onChange={(weftPct) => onChange({ weftPct })} />
        <PieceShrinkageSlider label={p.shrinkWarp} value={contact?.warpPct} onChange={(warpPct) => onChange({ warpPct })} />
        <PropertyRangeField label={p.pressure} value={pressure} min={0} max={MOST_PRESSURE} step={1} unit="Pa" isEdited={pressure > 0} onChange={(pressurePa) => onChange({ pressurePa })} />
        <PieceStrengthenField factor={contact?.strengthen} onChange={(strengthen) => onChange({ strengthen })} />
        {particles && <PropertyRangeField label={p.particleDistance} hint={p.particleHint} value={particles.mm ?? OWN_MM} min={PIECE_PARTICLE_RANGE.min} max={PIECE_PARTICLE_RANGE.max} step={0.5} unit="mm"
          isEdited={particles.mm !== undefined} onChange={(mm) => particles.onChange(mm === OWN_MM ? null : mm)} />}
        <PieceElasticList edges={edges} elastic={contact?.elastic} onChange={(elastic) => onChange({ elastic })} />
        <PieceGlueList others={others} glued={contact?.glue} onChange={(glue) => onChange({ glue })} />
        <PieceTackList piece={piece} tacks={contact?.tacks} names={others} onChange={(tacks) => onChange({ tacks })} />
        <PieceStateChoice state={contact?.state} onChange={(state) => onChange({ state })} />
      </div>
    </PanelSection>
  );
}
