"use client";

import { Hand, Maximize, Minus, Moon, MousePointer2, Plus, Redo2, Ruler, Scan, Sun, Triangle, Undo2 } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import ToolDivider from "@/components/workspace/ToolDivider";
import type { WorkspaceTool } from "@/types/dressWorkspace";
import type { Dictionary } from "@/types/i18n";

type DressToolStripProps = {
  text: Dictionary["dress"]["workspace"]["tools"];
  tool: WorkspaceTool;
  isDark: boolean;
  onTool: (tool: WorkspaceTool) => void;
  actions: { fit: () => void; actualSize: () => void; zoomIn: () => void; zoomOut: () => void; toggleTheme: () => void };
};

/** Icon tool strip under the menu bar. Pro tools stay visible but disabled until their milestone (M5). */
export default function DressToolStrip({ text, tool, isDark, onTool, actions }: DressToolStripProps) {
  return (
    <div role="toolbar" className="flex h-10 shrink-0 items-center gap-0.5 border-b border-line bg-surface px-2">
      <ToolButton label={text.select} shortcut="V" isActive={tool === "select"} onClick={() => onTool("select")}>
        <MousePointer2 className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={text.pan} shortcut="H / Space" isActive={tool === "pan"} onClick={() => onTool("pan")}>
        <Hand className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={text.fit} shortcut="F" onClick={actions.fit}>
        <Maximize className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={text.zoomOut} shortcut="−" onClick={actions.zoomOut}>
        <Minus className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={text.zoomIn} shortcut="+" onClick={actions.zoomIn}>
        <Plus className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={text.actualSize} shortcut="0" onClick={actions.actualSize}>
        <Scan className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={text.measure} disabled>
        <Ruler className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={text.notch} disabled>
        <Triangle className="size-4" aria-hidden />
      </ToolButton>
      <ToolDivider />
      <ToolButton label={text.undo} shortcut="⌘Z" disabled>
        <Undo2 className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={text.redo} shortcut="⇧⌘Z" disabled>
        <Redo2 className="size-4" aria-hidden />
      </ToolButton>
      <span className="flex-1" />
      <ToolButton label={text.theme} shortcut="T" onClick={actions.toggleTheme}>
        {isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      </ToolButton>
    </div>
  );
}
