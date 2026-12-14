import { useId } from "react";
import PanelSection from "@/components/workspace/PanelSection";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";

type PieceFabricSectionProps = { piece: PieceId; material: FabricId; fabric?: FabricId; onFabric: (fabric: FabricId | null) => void };

/** The selected pattern piece in the Property Editor: which fabric it is cut from, the garment's or one of its own. */
export default function PieceFabricSection({ piece, material, fabric, onFabric }: PieceFabricSectionProps) {
  const t = useDictionary(), p = t.properties, names = t.studio.material.names;
  const id = useId();
  return (
    <PanelSection title={p.piece} meta={t.pattern.pieces[piece]}>
      <label htmlFor={id} className="mb-1 block text-[11px] text-ink-3">{p.pieceFabric}</label>
      <select id={id} value={fabric ?? ""} onChange={(event) => onFabric((event.target.value || null) as FabricId | null)}
        className="w-full rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <option value="">{p.garmentFabric.replace("{name}", names[material])}</option>
        {(Object.keys(FABRIC_PRESETS) as FabricId[]).filter((other) => other !== material).map((other) => <option key={other} value={other}>{names[other]}</option>)}
      </select>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-3">{p.pieceHint}</p>
    </PanelSection>
  );
}
