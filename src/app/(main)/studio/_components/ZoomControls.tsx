import { Maximize, Minus, Plus } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type ZoomControlsProps = {
  zoom: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

const button = "flex size-9 items-center justify-center rounded-lg text-ink-2 transition hover:bg-surface-2 hover:text-ink disabled:opacity-30";

export default function ZoomControls({ zoom, canZoomIn, canZoomOut, onZoomIn, onZoomOut, onReset }: ZoomControlsProps) {
  const t = useDictionary().studio.canvas;

  return (
    <div className="absolute right-3 bottom-3 z-10 flex items-center gap-0.5 rounded-md border border-line bg-surface/90 p-0.5 backdrop-blur">
      <button type="button" className={button} onClick={onZoomOut} disabled={!canZoomOut} aria-label={t.zoomOut} title={t.zoomOut}>
        <Minus className="size-4" />
      </button>
      <span className="w-12 text-center text-[13px] font-semibold tabular-nums text-ink-2">{Math.round(zoom * 100)}%</span>
      <button type="button" className={button} onClick={onZoomIn} disabled={!canZoomIn} aria-label={t.zoomIn} title={t.zoomIn}>
        <Plus className="size-4" />
      </button>
      <button type="button" className={button} onClick={onReset} aria-label={t.reset} title={t.reset}>
        <Maximize className="size-4" />
      </button>
    </div>
  );
}
