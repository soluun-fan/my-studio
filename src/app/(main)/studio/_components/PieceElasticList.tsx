import { useDictionary } from "@/lib/i18n/useDictionary";
import type { EdgeElastic } from "@/types/layers";
import { edgeLabel } from "../_features/edgeLabel";
import PropertyRangeField from "./PropertyRangeField";

type PieceElasticListProps = { edges: string[] | null; elastic?: EdgeElastic[]; onChange: (elastic: EdgeElastic[]) => void };

/** A newly elastic edge: drawn in to 80 % of its cut length, half the way each substep. */
const START: Omit<EdgeElastic, "edge"> = { ratio: 0.8, strength: 0.5 };

/**
 * Elastic sewn along the piece's edges (plan D5, CLO's Elastic): tick an edge, then how far it is drawn in (40 … 100 % of its cut
 * length) and how firmly. The cloth beside it gathers; elastic only pulls in, so it tightens onto what it goes round.
 */
export default function PieceElasticList({ edges, elastic = [], onChange }: PieceElasticListProps) {
  const t = useDictionary(), p = t.properties, words = { edges: t.segments.edges, ...p.edgeParts };
  const set = (edge: string, change: Partial<EdgeElastic> | null) => {
    const others = elastic.filter((item) => item.edge !== edge), now = elastic.find((item) => item.edge === edge);
    onChange(change === null ? others : [...others, { ...START, ...now, ...change, edge }]);
  };
  return (
    <fieldset className="space-y-2">
      <legend className="text-[12px] text-ink-2">{p.elastic}</legend>
      {!edges && <p className="text-[11px] text-ink-3">{p.elasticLoading}</p>}
      {edges?.map((edge) => {
        const on = elastic.find((item) => item.edge === edge);
        return (
          <div key={edge} className="space-y-2">
            <label className="flex items-center gap-2 text-[12px] text-ink">
              <input type="checkbox" checked={Boolean(on)} onChange={(event) => set(edge, event.target.checked ? {} : null)} className="accent-[var(--accent)]" />
              {edgeLabel(edge, words)}
            </label>
            {on && <div className="space-y-2 pl-5">
              <PropertyRangeField label={p.elasticRatio} value={Math.round(on.ratio * 100)} min={40} max={100} step={1} unit="%" isEdited onChange={(value) => set(edge, { ratio: value / 100 })} />
              <PropertyRangeField label={p.elasticStrength} value={Math.round(on.strength * 100)} min={5} max={100} step={5} unit="%" isEdited onChange={(value) => set(edge, { strength: value / 100 })} />
            </div>}
          </div>
        );
      })}
      <p className="text-[11px] leading-relaxed text-ink-3">{p.elasticHint}</p>
    </fieldset>
  );
}
