import { Trash2 } from "lucide-react";
import { useEffect } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { TOPSTITCH } from "@/lib/trims/topstitchSettings";
import type { TopstitchMode, TopstitchStyle } from "@/types/trims";
import { useTopstitch } from "../_features/useTopstitch";
import TopstitchNumberField from "./TopstitchNumberField";

const MODES: TopstitchMode[] = ["edge", "free"];
const ROWS: TopstitchStyle["rows"][] = [1, 2, 3];
const pill = (isOn: boolean) => `rounded-md border px-2 py-0.5 font-medium ${isOn ? "border-accent bg-accent text-accent-ink" : "border-line hover:bg-surface-2"}`;

/**
 * The 2D window's panel for the topstitch tool (G3): how it takes an edge, then the style (rows, distances, stitch length, thread)
 * of the topstitch picked, or of the next one when none is; delete the picked or last one. Esc drops a half-made one and lets go of the picked one.
 */
export default function TopstitchPanel() {
  const { trims: t } = useDictionary();
  const topstitch = useTopstitch();
  const clear = topstitch?.tool.clear, select = topstitch?.tool.select;
  useEffect(() => {
    if (!clear || !select) return;
    // Esc drops a half-made topstitch and lets go of the picked one, so the style edits the next one again.
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { clear(); select(null); } };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); clear(); };
  }, [clear, select]);
  if (!topstitch) return null;
  const { stitches, tool, picked, changeStyle, remove } = topstitch;
  const shown = picked ?? stitches.at(-1) ?? null;
  const style: TopstitchStyle = picked ?? tool.style;
  const number = shown ? stitches.indexOf(shown) + 1 : 0;
  return (
    <div className="absolute top-3 left-3 z-10 max-h-[calc(100%-1.5rem)] w-64 space-y-2 overflow-auto rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <p>{t.hint[tool.mode]}</p>
      <div className="flex items-center gap-1.5" role="group" aria-label={t.mode}>
        {MODES.map((mode) => <button key={mode} type="button" aria-pressed={tool.mode === mode} onClick={() => tool.setMode(mode)} className={pill(tool.mode === mode)}>{t.modes[mode]}</button>)}
      </div>
      <p className="text-ink-2">{stitches.length >= TOPSTITCH.most ? t.full : fillTemplate(t.count, { n: String(stitches.length) })}</p>
      {shown && (
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold">{fillTemplate(picked ? t.picked : t.last, { n: String(number) })}</p>
          <button type="button" aria-label={t.remove} title={t.remove} onClick={() => remove(shown.id)} className="rounded-md border border-line p-1 hover:bg-surface-2">
            <Trash2 className="size-3.5" aria-hidden />
          </button>
        </div>
      )}
      <fieldset className="space-y-1.5 border-t border-line pt-2">
        <legend className="sr-only">{picked ? fillTemplate(t.picked, { n: String(number) }) : t.newStyle}</legend>
        {!picked && <p className="text-ink-2">{t.newStyle}</p>}
        <div className="flex items-center justify-between gap-2">
          <span>{t.rows}</span>
          <div className="flex gap-1" role="group" aria-label={t.rows}>
            {ROWS.map((rows) => <button key={rows} type="button" aria-pressed={style.rows === rows} onClick={() => changeStyle({ rows })} className={pill(style.rows === rows)}>{t.rowNames[rows]}</button>)}
          </div>
        </div>
        <TopstitchNumberField label={t.inset} value={style.inset} range={TOPSTITCH.inset} onChange={(inset) => changeStyle({ inset })} />
        <TopstitchNumberField label={t.gap} value={style.gap} range={TOPSTITCH.gap} isDisabled={style.rows === 1} onChange={(gap) => changeStyle({ gap })} />
        <TopstitchNumberField label={t.stitchLength} value={style.stitchLength} range={TOPSTITCH.stitchLength} onChange={(stitchLength) => changeStyle({ stitchLength })} />
        <TopstitchNumberField label={t.thickness} value={style.thickness} range={TOPSTITCH.thickness} onChange={(thickness) => changeStyle({ thickness })} />
        <label className="flex items-center justify-between gap-2">
          <span>{t.colour}</span>
          <input type="color" value={style.colour} onChange={(event) => changeStyle({ colour: event.target.value })} className="h-6 w-10 cursor-pointer rounded border border-line bg-transparent" />
        </label>
      </fieldset>
      <p className="text-ink-2">{t.bandNote}</p>
    </div>
  );
}
