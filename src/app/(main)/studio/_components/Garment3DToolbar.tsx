import { Sparkles, Play, RotateCcw, Ruler, SkipForward, Square, Table2, Volume2, VolumeX } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { TapeMeasure } from "@/types/tape";
import { useCommandStore } from "../_features/useCommandStore";
import WindowToolbar from "./WindowToolbar";

type Garment3DToolbarProps = {
  /** Live cloth is running; `isRunning` when the user started it (Simulate). */
  isLive: boolean;
  isRunning: boolean;
  onSimulate: () => void;
  onStop: () => void;
  /** Free mode (plan P4): the server drapes this garment finer, once asked. Left out when the server drapes anyway. */
  onFine?: () => void;
  /** While a garment is sewn step by step: straight on to its next step. */
  onNextStep?: () => void;
  /** A garment sewn step by step is heard while sewn: sound on or off, kept between visits. */
  sound?: { isOn: boolean; toggle: () => void };
  /** The tape measure (D10): girths and lengths on the finished garment. */
  tape: Pick<TapeMeasure, "isOn" | "isAvailable" | "toggle">;
};

/**
 * The 3D window's tools (owner, 2026-12-18: only what checks the fit): simulate, then the tape measure and the ease table. A garment
 * sewn step by step and heard (the хантааз) keeps its sewing tools in the guided studio too (D-101): «Амьдаар оёх» with its sound.
 */
export default function Garment3DToolbar(props: Garment3DToolbarProps) {
  const { toolbar: t, menus, toolbox: { labels } } = useDictionary();
  const store = useCommandStore();
  return (
    <WindowToolbar title={t.window3d} label={t.tools3d} isGuided={Boolean(props.sound)}>
      <button type="button" onClick={props.isLive ? props.onStop : props.onSimulate} aria-pressed={props.isLive} aria-keyshortcuts="Space"
        className={`flex h-8 items-center gap-1.5 rounded px-3 text-[12.5px] font-semibold transition ${props.isLive ? "bg-surface-3 text-ink hover:bg-surface-2" : "bg-accent text-accent-ink hover:opacity-90"}`}>
        {props.isLive ? <Square className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
        {props.isLive ? t.stop : t.simulate}
        <kbd className="ml-1 font-sans text-[10.5px] opacity-60">Space</kbd>
      </button>
      {props.onFine && !props.isRunning && (
        <button type="button" onClick={props.onFine} title={t.fineDrapeHint} className="in-[.guided]:hidden flex h-8 items-center gap-1.5 whitespace-nowrap rounded border border-line px-2.5 text-[12.5px] font-medium text-ink transition hover:bg-surface-2">
          <Sparkles className="size-3.5" aria-hidden /> {t.fineDrape}
        </button>
      )}
      {props.onNextStep && (
        <ToolButton label={t.nextStep} text={t.nextStep} onClick={props.onNextStep}>
          <SkipForward className="size-4" aria-hidden />
        </ToolButton>
      )}
      {props.isRunning && (
        <ToolButton label={t.sewAgain} onClick={props.onSimulate}>
          <RotateCcw className="size-4" aria-hidden />
        </ToolButton>
      )}
      {props.sound && (
        <ToolButton label={props.sound.isOn ? t.soundOn : t.soundOff} isActive={props.sound.isOn} onClick={props.sound.toggle}>
          {props.sound.isOn ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
        </ToolButton>
      )}
      <span className="flex items-center gap-0.5 in-[.guided]:hidden">
      <ToolDivider />
      <ToolButton label={props.tape.isAvailable ? t.tape : t.tapeNeedsGarment} text={labels.tape} isActive={props.tape.isOn} disabled={!props.tape.isAvailable} onClick={props.tape.toggle}>
        <Ruler className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={menus.commands["garment.ease"]} onClick={() => store.run("garment.ease")}>
        <Table2 className="size-4" aria-hidden />
      </ToolButton>
      </span>
    </WindowToolbar>
  );
}
