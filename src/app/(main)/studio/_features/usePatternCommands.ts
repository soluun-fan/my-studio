"use client";

import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { useRegisterCommands } from "./useRegisterCommands";

type PatternTool = "select" | "transform" | "edit" | "polygon" | "rectangle" | "ellipse" | "sewSegment" | "sewFree" | "topstitch" | "button" | "internalLine";

type PatternWindow = {
  tool: PatternTool; setTool: (tool: PatternTool) => void;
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
    // Curve points and added points are handled by the edit tool (its curve grips, double-click to add).
    "tool.curvePoint": on(() => setTool("edit")),
    "tool.addPoint": on(() => setTool("edit")),
    "tool.polygon": on(() => setTool("polygon"), true, tool === "polygon"),
    "tool.rectangle": on(() => setTool("rectangle"), true, tool === "rectangle"),
    "tool.ellipse": on(() => setTool("ellipse"), true, tool === "ellipse"),
    "sew.segment": on(() => setTool("sewSegment"), true, tool === "sewSegment"),
    "sew.free": on(() => setTool("sewFree"), true, tool === "sewFree"),
    "sew.topstitch": on(() => setTool("topstitch"), true, tool === "topstitch"),
    "sew.button": on(() => setTool("button"), true, tool === "button"),
    "tool.internalLine": on(() => setTool("internalLine"), true, tool === "internalLine"),
    // Seam allowance per edge (B6): pick an edge with the edit tool; the Property Editor sets its width and corner.
    "pattern.seamAllowance": on(() => setTool("edit")),
    "points.reset": on(resetPoints, hasMovedPoints),
    "pattern.dimensions": on(view.toggleDimensions, true, view.showDimensions),
    "pattern.zoomIn": on(view.zoomIn, view.canZoomIn),
    "pattern.zoomOut": on(view.zoomOut, view.canZoomOut),
    "pattern.zoomFit": on(view.resetZoom),
  };
  useRegisterCommands(commands);
}
