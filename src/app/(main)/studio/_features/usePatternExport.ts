"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/types/i18n";
import type { DraftedPattern, GarmentKind } from "@/types/pattern";
import { patternDxf } from "@/lib/dxf/patternDxf";
import { reportActivity } from "@/lib/activity/reportActivity";
import { downloadFile } from "@/lib/projects/downloadFile";
import { downloadSvg } from "./downloadSvg";
import { garmentFileName } from "./garmentFileName";
import { exportTiledPdf } from "./exportTiledPdf";

export type ExportMessageKey = keyof Dictionary["studio"]["exportMessages"];

/** Holds the canvas <svg> ref and runs the SVG / DXF downloads (named after the garment, `name`, as its 3D files are) and the A4
 * print export. Shows a short status message. */
export function usePatternExport(pattern: DraftedPattern, kind: GarmentKind, name: string, printText: Dictionary["pattern"]["print"]) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [message, setMessageState] = useState<ExportMessageKey | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A pattern file the member took away (SVG, DXF or the A4 print), counted for the admin's analytics.
  const countDownload = () => reportActivity("pattern_download").catch(() => undefined);

  const setMessage = (key: ExportMessageKey) => {
    setMessageState(key);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setMessageState(null), 4000);
  };

  const saveSvg = () => {
    if (!svgRef.current) return;
    try {
      downloadSvg(svgRef.current, garmentFileName(name, "svg"));
      setMessage("svgDone");
      countDownload();
    } catch {
      setMessage("svgError");
    }
  };

  const savePdf = () => {
    if (!svgRef.current) return;
    const isOpened = exportTiledPdf(svgRef.current, printText);
    setMessage(isOpened ? "printOpened" : "printBlocked");
    if (isOpened) countDownload();
  };

  // The pattern as the canvas shows it (hand edits and drawn pieces included), in mm for CAD programs (plan I3).
  const saveDxf = () => {
    downloadFile(patternDxf(pattern, kind), garmentFileName(name, "dxf"), "application/dxf");
    setMessage("dxfDone");
    countDownload();
  };

  return { svgRef, message, saveSvg, savePdf, saveDxf };
}
