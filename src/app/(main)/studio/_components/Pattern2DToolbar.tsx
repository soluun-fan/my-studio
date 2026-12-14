import { MousePointer2, Ruler, Spline } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import WindowToolbar from "./WindowToolbar";

export type PatternTool = "select" | "edit";

type Pattern2DToolbarProps = { tool: PatternTool; onTool: (tool: PatternTool) => void; showDimensions: boolean; onToggleDimensions: () => void };

/** The 2D window's tools, as CLO's: select a piece, or edit the pattern (its hems drag), then what is drawn on it. */
export default function Pattern2DToolbar({ tool, onTool, showDimensions, onToggleDimensions }: Pattern2DToolbarProps) {
  const t = useDictionary().toolbar;
  return (
    <WindowToolbar title={t.window2d} label={t.tools2d}>
      <ToolButton label={t.select} shortcut="A" isActive={tool === "select"} onClick={() => onTool("select")}>
        <MousePointer2 className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={t.edit} shortcut="Z" isActive={tool === "edit"} onClick={() => onTool("edit")}>
        <Spline className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={t.dimensions} variant="toggle" isActive={showDimensions} onClick={onToggleDimensions}>
        <Ruler className="size-4" aria-hidden />
      </ToolButton>
    </WindowToolbar>
  );
}
