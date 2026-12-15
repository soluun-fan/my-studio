"use client";

import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { useRegisterCommands } from "./useRegisterCommands";

type PatternWindow = {
  tool: "select" | "transform" | "edit"; setTool: (tool: "select" | "transform" | "edit") => void;
  hasMovedPoints: boolean; resetPoints: () => void;
  view: { showDimensions: boolean; toggleDimensions: () => void; canZoomIn: boolean; canZoomOut: boolean; zoomIn: () => void; zoomOut: () => void; resetZoom: () => void };
};

const on = (run: () => void, isEnabled = true, isChecked?: boolean): StudioCommand => ({ run, isEnabled, isChecked });

/** The 2D window's commands for the menus and their keys (CLO's 2D Pattern menu): tools, moved points, dimensions, zoom. */
export function usePatternCommands({ tool, setTool, hasMovedPoints, resetPoints, view }: PatternWindow) {
  const commands: Partial<Record<StudioCommandId, StudioCommand>> = {
    "tool.select": on(() => setTool("select"), true, tool === "select"),
    "tool.transform": on(() => setTool("transform"), true, tool === "transform"),
    "tool.edit": on(() => setTool("edit"), true, tool === "edit"),
    "points.reset": on(resetPoints, hasMovedPoints),
    "pattern.dimensions": on(view.toggleDimensions, true, view.showDimensions),
    "pattern.zoomIn": on(view.zoomIn, view.canZoomIn),
    "pattern.zoomOut": on(view.zoomOut, view.canZoomOut),
    "pattern.zoomFit": on(view.resetZoom),
  };
  useRegisterCommands(commands);
}
