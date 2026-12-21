import PanelSection from "@/components/workspace/PanelSection";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { CornerStyle, EdgeAllowance } from "@/types/allowance";
import type { EdgeAllowanceView } from "../_features/edgeAllowanceOf";
import { useStudioSettings } from "../_features/useStudioSettings";

type EdgeAllowanceSectionProps = { view: EdgeAllowanceView; onChange: (change: EdgeAllowance | null) => void };

const CM_PER_INCH = 2.54;
const MOST_CM = 5;
const CORNERS: CornerStyle[] = ["mitred", "squared", "turnedBack"];

/**
 * The picked edge's seam allowance (CLO's Seam Allowance, plan B6), under the Selection: its width (0–5 cm, typed or slid, in
 * the studio's units) and the corner where it meets the next edge. Only the cut line changes: the seam line and the 3D do not.
 */
export default function EdgeAllowanceSection({ view, onChange }: EdgeAllowanceSectionProps) {
  const t = useDictionary().selection.allowance, { units } = useStudioSettings();
  const scale = units === "in" ? CM_PER_INCH : 1;
  const shown = Math.round((view.width / scale) * 100) / 100;
  const setWidth = (value: number) => Number.isFinite(value) && onChange({ width: value * scale, corner: view.isSet ? view.corner : undefined });
  if (view.kind === "fold") return <PanelSection title={t.title}><p className="text-[12px] text-ink-3">{t.fold}</p></PanelSection>;
  return (
    <PanelSection title={t.title} hint={t.hint}>
      <label className="block space-y-0.5 text-[12.5px]">
        <span className="flex items-center justify-between gap-2">
          <span className="text-ink-2">{view.kind === "hem" ? t.hemWidth : t.width}</span>
          <span className="flex items-center gap-1">
            <input type="number" min={0} max={MOST_CM / scale} step={units === "in" ? 0.125 : 0.1} value={shown} aria-label={t.width}
              onChange={(event) => event.target.value !== "" && setWidth(Number(event.target.value))}
              className="w-16 rounded border border-line bg-surface-2 px-1 py-0.5 text-right tabular-nums" />
            <span className="text-ink-3">{units}</span>
          </span>
        </span>
        <input type="range" min={0} max={MOST_CM} step={0.1} value={view.width} aria-label={t.width}
          onChange={(event) => onChange({ width: Number(event.target.value), corner: view.isSet ? view.corner : undefined })} className="w-full accent-(--accent)" />
      </label>
      <div role="radiogroup" aria-label={t.corner} className="space-y-1 text-[12.5px]">
        <p className="text-ink-2">{t.corner}</p>
        <div className="grid grid-cols-3 gap-1">
          {CORNERS.map((corner) => (
            <button key={corner} type="button" role="radio" aria-checked={view.corner === corner} title={t.cornerHints[corner]}
              onClick={() => onChange({ width: view.width, corner })}
              className={`rounded border px-1.5 py-1 text-[11.5px] transition ${view.corner === corner ? "border-accent bg-accent/15 text-ink" : "border-line text-ink-2 hover:bg-surface-2"}`}>
              {t.corners[corner]}
            </button>
          ))}
        </div>
      </div>
      {view.isSet && (
        <button type="button" onClick={() => onChange(null)} className="text-[12px] text-accent-strong hover:underline">{t.reset}</button>
      )}
    </PanelSection>
  );
}
