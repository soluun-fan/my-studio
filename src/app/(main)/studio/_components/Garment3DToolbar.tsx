import { Hand, PenTool, PersonStanding, Pin, PinOff, Play, RotateCcw, Square } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import { useDictionary } from "@/lib/i18n/useDictionary";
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
  /** Posing the avatar's arms by their joints; `canPose` when it has arms. */
  posing: { isOn: boolean; canPose: boolean; onToggle: () => void };
  /** The 3D pen on the avatar; `canPen` once the body is there and the live cloth is off. */
  pen: { isOn: boolean; canPen: boolean; onToggle: () => void };
};

/** The 3D window's tools, as CLO's: simulate, then what the hand does to the cloth (pull it, or pin it), then remove pins; and posing the avatar. */
export default function Garment3DToolbar(props: Garment3DToolbarProps) {
  const { toolbar: t, pen: { tool: pen } } = useDictionary();
  const hint = (label: string) => (props.isRunning ? label : `${label} · ${t.needsSimulate}`);
  return (
    <WindowToolbar title={t.window3d} label={t.tools3d}>
      <button type="button" onClick={props.isLive ? props.onStop : props.onSimulate} aria-pressed={props.isLive} aria-keyshortcuts="Space"
        className={`flex h-8 items-center gap-1.5 rounded px-3 text-[12.5px] font-semibold transition ${props.isLive ? "bg-surface-3 text-ink hover:bg-surface-2" : "bg-accent text-accent-ink hover:opacity-90"}`}>
        {props.isLive ? <Square className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
        {props.isLive ? t.stop : t.simulate}
        <kbd className="ml-1 font-sans text-[10.5px] opacity-60">Space</kbd>
      </button>
      {props.isRunning && (
        <ToolButton label={t.sewAgain} onClick={props.onSimulate}>
          <RotateCcw className="size-4" aria-hidden />
        </ToolButton>
      )}
      <ToolDivider />
      <ToolButton label={hint(t.move)} shortcut="Q" isActive={props.isRunning && !props.isPinning} disabled={!props.isRunning} onClick={() => props.onPinning(false)}>
        <Hand className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={hint(t.pin)} shortcut="W" isActive={props.isRunning && props.isPinning} disabled={!props.isRunning} onClick={() => props.onPinning(true)}>
        <Pin className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.unpin} disabled={!props.isRunning} onClick={props.onUnpin}>
        <PinOff className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={props.posing.canPose ? t.pose : t.needsArms} shortcut="E" isActive={props.posing.isOn} disabled={!props.posing.canPose} onClick={props.posing.onToggle}>
        <PersonStanding className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={pen} isActive={props.pen.isOn} disabled={!props.pen.canPen} onClick={props.pen.onToggle}>
        <PenTool className="size-4" aria-hidden />
      </ToolButton>
    </WindowToolbar>
  );
}
