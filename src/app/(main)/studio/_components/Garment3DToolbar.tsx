import { Hand, Paperclip, PenTool, Sparkles, PersonStanding, Pin, PinOff, Play, RotateCcw, Ruler, Square } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { TapeMeasure } from "@/types/tape";
import { tackTool } from "../_features/tackTool";
import { useTackCommand } from "../_features/useTackCommand";
import DisplayMenu from "./DisplayMenu";
import WindowToolbar from "./WindowToolbar";

type Garment3DToolbarProps = {
  /** Live cloth is running; `isRunning` when the user started it (Simulate), so its cloth can be pulled and pinned. */
  isLive: boolean;
  isRunning: boolean;
  isPinning: boolean;
  onSimulate: () => void;
  onStop: () => void;
  onPinning: (isPinning: boolean) => void;
  onUnpin: () => void;
  /** Free mode (plan P4): the server drapes this garment finer, once asked. Left out when the server drapes anyway. */
  onFine?: () => void;
  /** Posing the avatar's arms by their joints; `canPose` when it has arms. */
  posing: { isOn: boolean; canPose: boolean; onToggle: () => void };
  /** The 3D pen on the avatar; `canPen` once the body is there and the live cloth is off. */
  pen: { isOn: boolean; canPen: boolean; onToggle: () => void };
  /** The tape measure (D10): girths and lengths on the finished garment. */
  tape: Pick<TapeMeasure, "isOn" | "isAvailable" | "toggle">;
};

/** The 3D window's tools, as CLO's: simulate, then what the hand does to the cloth (pull it, or pin it), then remove pins; posing the avatar; the 3D pen, the tape measure, and what the window shows (Display). */
export default function Garment3DToolbar(props: Garment3DToolbarProps) {
  const { toolbar: t, pen: { tool: pen }, toolbox: { labels } } = useDictionary();
  const isTacking = useTackCommand(props.tape.isAvailable);
  const hint = (label: string) => (props.isRunning ? label : `${label} · ${t.needsSimulate}`);
  return (
    <WindowToolbar title={t.window3d} label={t.tools3d}>
      <button type="button" onClick={props.isLive ? props.onStop : props.onSimulate} aria-pressed={props.isLive} aria-keyshortcuts="Space"
        className={`flex h-8 items-center gap-1.5 rounded px-3 text-[12.5px] font-semibold transition ${props.isLive ? "bg-surface-3 text-ink hover:bg-surface-2" : "bg-accent text-accent-ink hover:opacity-90"}`}>
        {props.isLive ? <Square className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
        {props.isLive ? t.stop : t.simulate}
        <kbd className="ml-1 font-sans text-[10.5px] opacity-60">Space</kbd>
      </button>
      {props.onFine && !props.isRunning && (
        <button type="button" onClick={props.onFine} title={t.fineDrapeHint} className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded border border-line px-2.5 text-[12.5px] font-medium text-ink transition hover:bg-surface-2">
          <Sparkles className="size-3.5" aria-hidden /> {t.fineDrape}
        </button>
      )}
      {props.isRunning && (
        <ToolButton label={t.sewAgain} onClick={props.onSimulate}>
          <RotateCcw className="size-4" aria-hidden />
        </ToolButton>
      )}
      <ToolDivider />
      <ToolButton label={hint(t.move)} text={labels.move} shortcut="Q" isActive={props.isRunning && !props.isPinning} disabled={!props.isRunning} onClick={() => props.onPinning(false)}>
        <Hand className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={hint(t.pin)} text={labels.pin} shortcut="W" isActive={props.isRunning && props.isPinning} disabled={!props.isRunning} onClick={() => props.onPinning(true)}>
        <Pin className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.unpin} text={labels.unpin} disabled={!props.isRunning} onClick={props.onUnpin}>
        <PinOff className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={props.posing.canPose ? t.pose : t.needsArms} text={labels.pose} shortcut="E" isActive={props.posing.isOn} disabled={!props.posing.canPose} onClick={props.posing.onToggle}>
        <PersonStanding className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={pen} text={labels.pen} isActive={props.pen.isOn} disabled={!props.pen.canPen} onClick={props.pen.onToggle}>
        <PenTool className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={props.tape.isAvailable ? t.tape : t.tapeNeedsGarment} text={labels.tape} isActive={props.tape.isOn} disabled={!props.tape.isAvailable} onClick={props.tape.toggle}>
        <Ruler className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={props.tape.isAvailable ? t.tack : t.tapeNeedsGarment} text={labels.tack} isActive={isTacking} disabled={!props.tape.isAvailable} onClick={() => tackTool.setOn(!isTacking)}>
        <Paperclip className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <DisplayMenu />
    </WindowToolbar>
  );
}
