import { Expand, Pin, PinOff, RotateCcw, ScanSearch, Shrink, ZoomOut } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { CameraView } from "@/types/garment3d";
import ViewIcon from "./ViewIcon";

type ViewerToolStripProps = {
  view: CameraView;
  onView: (view: CameraView) => void;
  /** Close-up and separate pieces look at the finished drape, so they wait while the live cloth runs. */
  isLive: boolean;
  /** In a run the user started (the automatic one hands back to the server garment once still): cloth let go of stays pinned
   * (CLO's pins); `onUnpin` takes every pin out. */
  isPinnable: boolean;
  isPinning: boolean;
  onTogglePinning: () => void;
  onUnpin: () => void;
  isDetail: boolean;
  onToggleDetail: () => void;
  isExploded: boolean;
  onToggleExploded: () => void;
};

const VIEWS = ["front", "side", "back"] as const;

/** The 3D window's tools in one vertical strip on its left edge, as in CAD tools: camera views, then display modes. */
export default function ViewerToolStrip(props: ViewerToolStripProps) {
  const t = useDictionary().studio.viewer;
  return (
    <div role="toolbar" aria-orientation="vertical" aria-label={t.stageLabel} className="absolute top-1/2 left-3 z-10 flex -translate-y-1/2 flex-col gap-0.5 rounded-md border border-line bg-surface/95 p-1 shadow-lg backdrop-blur">
      {VIEWS.map((view) => (
        <ToolButton key={view} label={t[view]} isActive={props.view === view} variant="toggle" tooltipSide="right" onClick={() => props.onView(view)}>
          <ViewIcon view={view} />
        </ToolButton>
      ))}
      <ToolButton label={t.reset} tooltipSide="right" onClick={() => props.onView("front")}>
        <RotateCcw className="size-4" aria-hidden />
      </ToolButton>
      {props.isPinnable && (
        <>
          <span className="mx-auto my-1 h-px w-5 bg-line" aria-hidden />
          <ToolButton label={t.pin} isActive={props.isPinning} variant="toggle" tooltipSide="right" onClick={props.onTogglePinning}>
            <Pin className="size-4" aria-hidden />
          </ToolButton>
          <ToolButton label={t.unpin} tooltipSide="right" onClick={props.onUnpin}>
            <PinOff className="size-4" aria-hidden />
          </ToolButton>
        </>
      )}
      {!props.isLive && (
        <>
          <span className="mx-auto my-1 h-px w-5 bg-line" aria-hidden />
          <ToolButton label={props.isDetail ? t.fullGarment : t.detail} isActive={props.isDetail} variant="toggle" tooltipSide="right" onClick={props.onToggleDetail}>
            {props.isDetail ? <ZoomOut className="size-4" aria-hidden /> : <ScanSearch className="size-4" aria-hidden />}
          </ToolButton>
          <ToolButton label={props.isExploded ? t.assemble : t.explode} isActive={props.isExploded} variant="toggle" tooltipSide="right" onClick={props.onToggleExploded}>
            {props.isExploded ? <Shrink className="size-4" aria-hidden /> : <Expand className="size-4" aria-hidden />}
          </ToolButton>
        </>
      )}
    </div>
  );
}
