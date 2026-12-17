import { Link2Off, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { BUTTON } from "@/lib/trims/buttonSettings";
import type { ButtonStyle } from "@/types/buttons";
import type { ButtonMode } from "../_features/useButtonTool";
import { useStudioButtons } from "../_features/useStudioButtons";
import { useTackToolOff } from "../_features/useTackToolOff";
import TopstitchNumberField from "./TopstitchNumberField";

const MODES: ButtonMode[] = ["button", "hole", "link"];
const HOLES: ButtonStyle["holes"][] = [2, 4];
const pill = (isOn: boolean) => `rounded-md border px-2 py-0.5 font-medium ${isOn ? "border-accent bg-accent text-accent-ink" : "border-line hover:bg-surface-2"}`;
const numberOf = (id: string) => id.slice(id.lastIndexOf("-") + 1);

/**
 * The 2D window's panel for the button tool (G1): what a click does (button, buttonhole, button up), the style of the button
 * picked or of the next one, which way a new buttonhole runs, and the picked button's or hole's own actions. Esc lets go.
 */
export default function ButtonPanel() {
  const { buttons: t } = useDictionary();
  const studio = useStudioButtons();
  const select = studio?.tool.select;
  useTackToolOff();
  useEffect(() => {
    if (!select) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") select(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);
  if (!studio) return null;
  const { tool, picked, pickedHole, changeStyle, remove, link, buttons } = studio;
  const style: ButtonStyle = picked ?? tool.style;
  const hint = tool.mode === "link" && tool.linking ? t.hints.linking : t.hints[tool.mode];
  return (
    <div className="absolute top-3 left-3 z-10 max-h-[calc(100%-1.5rem)] w-64 space-y-2 overflow-auto rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <p>{hint}</p>
      <div className="flex items-center gap-1.5" role="group" aria-label={t.tool}>
        {MODES.map((mode) => <button key={mode} type="button" aria-pressed={tool.mode === mode} onClick={() => tool.setMode(mode)} className={pill(tool.mode === mode)}>{t.modes[mode]}</button>)}
      </div>
      {!buttons.length && <p className="text-ink-2">{t.none}</p>}
      {(picked || pickedHole) && (
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold">
            {picked ? fillTemplate(t.buttonName, { n: numberOf(picked.id) }) : fillTemplate(t.holeName, { n: numberOf(pickedHole!.id) })}
            {picked?.holeId && <span className="block font-normal text-ink-2">{fillTemplate(t.buttonedTo, { n: numberOf(picked.holeId) })}</span>}
          </p>
          <div className="flex gap-1">
            {picked?.holeId && (
              <button type="button" aria-label={t.unbutton} title={t.unbutton} onClick={() => link(picked.id)} className="rounded-md border border-line p-1 hover:bg-surface-2">
                <Link2Off className="size-3.5" aria-hidden />
              </button>
            )}
            <button type="button" aria-label={t.remove} title={t.remove} onClick={() => remove((picked ?? pickedHole)!.id)} className="rounded-md border border-line p-1 hover:bg-surface-2">
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      )}
      <fieldset className="space-y-1.5 border-t border-line pt-2">
        <legend className="sr-only">{t.modes.button}</legend>
        <TopstitchNumberField label={t.size} value={style.sizeMm} range={{ ...BUTTON.sizeMm, step: 1 }} onChange={(sizeMm) => changeStyle({ sizeMm })} />
        <div className="flex items-center justify-between gap-2">
          <span>{t.holes}</span>
          <div className="flex gap-1" role="group" aria-label={t.holes}>
            {HOLES.map((holes) => <button key={holes} type="button" aria-pressed={style.holes === holes} onClick={() => changeStyle({ holes })} className={pill(style.holes === holes)}>{holes}</button>)}
          </div>
        </div>
        <label className="flex items-center justify-between gap-2">
          <span>{t.colour}</span>
          <input type="color" value={style.colour} onChange={(event) => changeStyle({ colour: event.target.value })} className="h-6 w-10 cursor-pointer rounded border border-line bg-transparent" />
        </label>
        <div className="flex items-center justify-between gap-2">
          <span>{t.slit}</span>
          <div className="flex gap-1" role="group" aria-label={t.slit}>
            {([0, 90] as const).map((angle) => <button key={angle} type="button" aria-pressed={tool.angle === angle} onClick={() => tool.setAngle(angle)} className={pill(tool.angle === angle)}>{angle ? t.along : t.across}</button>)}
          </div>
        </div>
      </fieldset>
    </div>
  );
}
