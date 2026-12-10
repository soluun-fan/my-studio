"use client";

import type { RefObject } from "react";
import { CANVAS_PX_PER_CM } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import type { AdultDeelDraft } from "@/lib/deel/adultDeelTypes";
import type { AdultDeelPieceId } from "@/lib/deel/adultDeelTypes";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useElementWidth } from "../_features/useElementWidth";
import CanvasLegend from "./CanvasLegend";
import DeelPatternSvg from "./DeelPatternSvg";
import ZoomControls from "./ZoomControls";

type View = { zoom: number; showDimensions: boolean; canZoomIn: boolean; canZoomOut: boolean; zoomIn: () => void; zoomOut: () => void; resetZoom: () => void; toggleDimensions: () => void };
type Props = { pattern: AdultDeelDraft; text: Dictionary["deel"]; svgRef: RefObject<SVGSVGElement | null>; hidden: boolean; view: View; selected: AdultDeelPieceId | null; onSelect: (piece: AdultDeelPieceId) => void };

export default function DeelPatternCanvas({ pattern, text, svgRef, hidden, view, selected, onSelect }: Props) {
  const { setElement: setViewport, width } = useElementWidth<HTMLDivElement>();
  const scale = (width > 0 ? Math.min(CANVAS_PX_PER_CM, (width - 48) / pattern.width) : CANVAS_PX_PER_CM) * view.zoom;

  return (
    <section aria-label={text.patternTitle} className={`relative min-h-[70vh] min-w-0 flex-1 flex-col lg:min-h-0 ${hidden ? "hidden" : "flex"}`}>
      <header className="absolute top-3 left-3 z-10 rounded-md border border-line bg-surface/90 px-3 py-2 backdrop-blur">
        <h2 className="text-[12px] font-semibold text-ink">{text.patternTitle}</h2>
        <p className="mt-0.5 text-[10.5px] tabular-nums text-ink-3">{text.canvas.scale} · {fillTemplate(text.canvas.seamAllowance, { value: pattern.seamAllowance.toFixed(1) })}</p>
      </header>
      <div ref={setViewport} className="dot-grid flex-1 overflow-auto">
        <div className="flex min-h-full w-max min-w-full items-center px-6 pt-16 pb-20">
          <DeelPatternSvg pattern={pattern} title={text.patternTitle} text={text} svgRef={svgRef} showDimensions={view.showDimensions} width={pattern.width * scale} height={pattern.height * scale} selected={selected} onSelect={onSelect} />
        </div>
      </div>
      <CanvasLegend showDimensions={view.showDimensions} onToggleDimensions={view.toggleDimensions} />
      <ZoomControls zoom={view.zoom} canZoomIn={view.canZoomIn} canZoomOut={view.canZoomOut} onZoomIn={view.zoomIn} onZoomOut={view.zoomOut} onReset={view.resetZoom} />
    </section>
  );
}
