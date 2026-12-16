import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Pen3D } from "../_features/usePen3D";
import FlatPreview from "./FlatPreview";
import TransformField from "./TransformField";

type PenPanelProps = { pen: Pen3D };

const button = "rounded-md border border-line bg-surface-2 px-2 py-1 text-[11.5px] font-medium hover:bg-surface-3 disabled:opacity-40";
const LEGEND = [["shrunk", "var(--piece-1)"], ["true", "var(--ok)"], ["stretched", "var(--warn)"], ["overstretched", "var(--bad)"]] as const;

/** The 3D pen's panel (CLO's 3D Pen and Flatten): close or undo the line, mirror, ease, flatten, look at the distortion, add to the pattern. */
export default function PenPanel({ pen }: PenPanelProps) {
  const text = useDictionary().pen;
  const made = pen.flattened?.filter((loop) => loop !== null) ?? [];
  return (
    <section aria-label={text.title} className="absolute top-14 left-3 z-20 w-72 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <h3 className="mb-1 font-semibold">{text.title}</h3>
      <p className="text-[11px] text-ink/70">{text.hint}</p>
      <p className="mt-1.5 tabular-nums">{fillTemplate(text.status, { points: String(pen.current.length), loops: String(pen.loops.length) })}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <button type="button" className={button} disabled={pen.current.length < 3} onClick={pen.closeLoop}>{text.close}</button>
        <button type="button" className={button} disabled={pen.current.length === 0} onClick={pen.undoPoint}>{text.undoPoint}</button>
        <button type="button" className={button} disabled={pen.current.length + pen.loops.length === 0} onClick={pen.clear}>{text.clear}</button>
      </div>
      <label className="mt-2 flex items-center gap-2">
        <input type="checkbox" checked={pen.isMirrored} onChange={(event) => pen.setIsMirrored(event.target.checked)} />
        <span>{text.mirror}</span>
      </label>
      {pen.isAsymmetric && <p role="alert" className="mt-1 text-[11px] text-warn">{text.asymmetric}</p>}
      <div className="mt-2 w-32">
        <TransformField label={text.ease} value={pen.easePercent} step={1} min={-20} max={20} onChange={pen.setEasePercent} />
      </div>
      <button type="button" className={`${button} mt-2 w-full bg-accent text-accent-ink`} disabled={pen.loops.length === 0} onClick={pen.flatten}>{text.flatten}</button>
      {pen.flattened && (
        <>
          <div className="mt-2 flex flex-wrap gap-2">
            {made.map((loop, k) => <FlatPreview key={k} loop={loop} label={fillTemplate(text.preview, { n: String(k + 1) })} />)}
          </div>
          {made.length < pen.flattened.length && <p role="alert" className="mt-1 text-[11px] text-bad">{text.failed}</p>}
          <ul className="mt-2 grid grid-cols-2 gap-1 text-[10.5px]">
            {LEGEND.map(([band, colour]) => (
              <li key={band} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: colour }} />{text.bands[band]}</li>
            ))}
          </ul>
          <button type="button" className={`${button} mt-2 w-full`} disabled={!pen.canAdd} onClick={pen.addToPattern}>{text.add}</button>
        </>
      )}
    </section>
  );
}
