import { MousePointer2, Pin, PinOff, Play, Square, RotateCcw } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import { useDictionary } from "@/lib/i18n/useDictionary";

type Props = { isOn: boolean; isManual: boolean; isPinning: boolean; onPin: (value: boolean) => void; onUnpin: () => void; onStart: () => void; onStop: () => void };

export default function GarmentToolbar(props: Props) {
  const { tools, studio: { viewer } } = useDictionary();
  return (
    <div role="toolbar" aria-label={tools.garment} className="relative z-20 flex min-h-11 flex-wrap items-center gap-1 border-b border-line bg-surface px-2 py-1">
      <ToolButton label={tools.select} isActive={!props.isPinning} onClick={() => props.onPin(false)}><MousePointer2 className="size-4" /></ToolButton>
      <ToolDivider />
      <button type="button" aria-pressed={props.isManual} onClick={props.isManual ? props.onStop : props.onStart}
        className="flex h-8 items-center gap-1.5 rounded bg-accent px-2 text-xs font-semibold text-accent-ink">
        {props.isManual ? <Square className="size-4" /> : <Play className="size-4" />}{props.isManual ? viewer.stopSimulation : viewer.simulate}
      </button>
      {props.isOn && <button type="button" onClick={props.onStart} className="flex h-8 items-center gap-1 rounded px-2 text-xs text-ink-2 hover:bg-surface-2"><RotateCcw className="size-4" />{viewer.sewAgain}</button>}
      <ToolDivider />
      <ToolButton label={props.isManual ? viewer.pin : tools.pinDisabled} disabled={!props.isManual} isActive={props.isPinning} onClick={() => props.onPin(true)}><Pin className="size-4" /></ToolButton>
      <ToolButton label={viewer.unpin} disabled={!props.isManual} onClick={props.onUnpin}><PinOff className="size-4" /></ToolButton>
    </div>
  );
}
