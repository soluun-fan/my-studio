import { Circle, CircleDot, Ellipsis, Link2, PanelTopClose, PenLine, Move, MousePointer2, Pentagon, RotateCcw, Ruler, Spline, Square, Waypoints } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import WindowToolbar from "./WindowToolbar";

export type PatternTool = "select" | "transform" | "edit" | "polygon" | "rectangle" | "ellipse" | "sewSegment" | "sewFree" | "topstitch" | "button" | "internalLine";

type Pattern2DToolbarProps = {
  tool: PatternTool; onTool: (tool: PatternTool) => void; showDimensions: boolean; onToggleDimensions: () => void;
  /** The tool's panel over the sheet's top-left corner (hints, seam settings), shown or folded away so it covers nothing. */
  showToolPanel: boolean; onToggleToolPanel: () => void;
  /** Outline points moved by hand can all be put back where the draft has them. */
  hasMovedPoints: boolean; onResetPoints: () => void;
};

/** The 2D window's tools, as CLO's: select a piece, transform it (move, turn, flip, scale), or edit the pattern (its points and hems drag), then what is drawn on it. */
export default function Pattern2DToolbar({ tool, onTool, showDimensions, onToggleDimensions, showToolPanel, onToggleToolPanel, hasMovedPoints, onResetPoints }: Pattern2DToolbarProps) {
  const { toolbar: t, drawing, trims, internalLines, buttons, toolbox: { labels } } = useDictionary();
  return (
    <WindowToolbar title={t.window2d} label={t.tools2d}>
      <ToolButton label={t.select} text={labels.select} isActive={tool === "select"} onClick={() => onTool("select")}>
        <MousePointer2 className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.transform} text={labels.transform} shortcut="A" isActive={tool === "transform"} onClick={() => onTool("transform")}>
        <Move className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.edit} text={labels.edit} shortcut="Z" isActive={tool === "edit"} onClick={() => onTool("edit")}>
        <Spline className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.resetPoints} text={labels.reset} disabled={!hasMovedPoints} onClick={onResetPoints}>
        <RotateCcw className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={drawing.polygon} text={labels.polygon} shortcut="H" isActive={tool === "polygon"} onClick={() => onTool("polygon")}>
        <Pentagon className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={drawing.rectangle} text={labels.rectangle} shortcut="S" isActive={tool === "rectangle"} onClick={() => onTool("rectangle")}>
        <Square className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={drawing.ellipse} text={labels.ellipse} isActive={tool === "ellipse"} onClick={() => onTool("ellipse")}>
        <Circle className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={internalLines.tool} text={labels.internalLine} isActive={tool === "internalLine"} onClick={() => onTool("internalLine")}>
        <PenLine className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={t.sewSegment} text={labels.sewSegment} shortcut="N" isActive={tool === "sewSegment"} onClick={() => onTool("sewSegment")}>
        <Link2 className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.sewFree} text={labels.sewFree} shortcut="M" isActive={tool === "sewFree"} onClick={() => onTool("sewFree")}>
        <Waypoints className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={trims.topstitch} text={labels.topstitch} isActive={tool === "topstitch"} onClick={() => onTool("topstitch")}><Ellipsis className="size-4" aria-hidden /></ToolButton>
      <ToolButton label={buttons.tool} text={labels.button} isActive={tool === "button"} onClick={() => onTool("button")}><CircleDot className="size-4" aria-hidden /></ToolButton>
      <ToolDivider />
      <ToolButton label={t.dimensions} text={labels.dimensions} variant="toggle" isActive={showDimensions} onClick={onToggleDimensions}>
        <Ruler className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.toolPanel} text={labels.toolPanel} variant="toggle" isActive={showToolPanel} onClick={onToggleToolPanel}>
        <PanelTopClose className="size-4" aria-hidden />
      </ToolButton>
    </WindowToolbar>
  );
}
