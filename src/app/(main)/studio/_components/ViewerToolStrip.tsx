import { Camera, RotateCcw } from "lucide-react";
import { useState } from "react";
import ToolButton from "@/components/workspace/ToolButton";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { CameraView } from "@/types/garment3d";
import ViewIcon from "./ViewIcon";

type ViewerToolStripProps = {
  view: CameraView;
  onView: (view: CameraView) => void;
};

const VIEWS = ["front", "side", "back"] as const;

/**
 * The 3D window's tools in one vertical strip on its left edge, as in CAD tools: the camera views. On phones the
 * strip would cover the garment, so it folds into one button in the top-left corner that opens the same tools in a small grid.
 */
export default function ViewerToolStrip(props: ViewerToolStripProps) {
  const studio = useDictionary().studio, t = studio.viewer;
  const [isOpen, setIsOpen] = useState(false);
  const tools = isOpen ? "contents" : "contents max-md:hidden", grid = isOpen ? "max-md:grid max-md:grid-cols-4 max-md:gap-3" : "";
  return (
    <div role="toolbar" aria-orientation="vertical" aria-label={t.stageLabel}
      className={`absolute top-1/2 left-3 z-10 flex -translate-y-1/2 flex-col gap-0.5 rounded-md border border-line bg-surface/95 p-1 shadow-lg backdrop-blur max-md:top-2 max-md:left-2 max-md:translate-y-0 ${grid}`}>
      <button type="button" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-label={studio.a11y.viewMode} title={studio.a11y.viewMode}
        className={`flex size-8 items-center justify-center rounded md:hidden ${isOpen ? "bg-surface-3 text-accent-strong" : "text-ink-2"}`}>
        <Camera className="size-4" aria-hidden />
      </button>
      <span className={tools}>
      {VIEWS.map((view) => (
        <ToolButton key={view} label={t[view]} isActive={props.view === view} variant="toggle" tooltipSide="right" onClick={() => props.onView(view)}>
          <ViewIcon view={view} />
        </ToolButton>
      ))}
      <ToolButton label={t.reset} tooltipSide="right" onClick={() => props.onView("front")}>
        <RotateCcw className="size-4" aria-hidden />
      </ToolButton>
      </span>
    </div>
  );
}
