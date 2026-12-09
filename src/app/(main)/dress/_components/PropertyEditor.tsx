"use client";

import { Link2 } from "lucide-react";
import type { WorkspacePiece } from "@/types/dressWorkspace";
import type { Dictionary } from "@/types/i18n";
import PropertyRow from "./PropertyRow";

type PropertyEditorProps = {
  piece: WorkspacePiece | null;
  hoveredEdgeId: string | null;
  text: Dictionary["dress"]["workspace"]["properties"];
  onHoverEdge: (edgeId: string | null) => void;
};

const cm = (mm: number) => (mm / 10).toFixed(1);

/** Properties of the selected piece; each edge row highlights the edge and its partner seam on the canvas. */
export default function PropertyEditor({ piece, hoveredEdgeId, text, onHoverEdge }: PropertyEditorProps) {
  if (!piece) return <p className="py-2 text-[12px] leading-relaxed text-ink-3">{text.nothing}</p>;

  return (
    <div className="flex flex-col gap-3">
      <dl className="divide-y divide-line">
        <PropertyRow label={text.cut}>{piece.cutNote}</PropertyRow>
        <PropertyRow label={text.size}>
          {cm(piece.bounds.width)} × {cm(piece.bounds.height)} {text.unitCm}
        </PropertyRow>
        <PropertyRow label={text.area}>{Math.round(piece.area_cm2)} {text.unitCm2}</PropertyRow>
        <PropertyRow label={text.darts}>{piece.dartCount}</PropertyRow>
      </dl>

      {piece.edges.length > 0 && (
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">{text.edges}</p>
          <ul className="flex flex-col gap-1">
            {piece.edges.map((edge) => {
              const isHovered = edge.edgeId === hoveredEdgeId || edge.partner?.edgeId === hoveredEdgeId;
              const difference = edge.partner ? edge.length_mm - edge.partner.length_mm : 0;
              return (
                <li
                  key={edge.edgeId}
                  onMouseEnter={() => onHoverEdge(edge.edgeId)}
                  onMouseLeave={() => onHoverEdge(null)}
                  className={`rounded border px-2 py-1.5 text-[12px] ${isHovered ? "border-accent bg-accent-soft" : "border-line bg-surface-2"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-ink">{edge.label.split(" · ")[1] ?? edge.label}</span>
                    <span className="text-ink tabular-nums">{cm(edge.length_mm)} {text.unitCm}</span>
                  </div>
                  <div className="mt-0.5 flex justify-between text-[11px] text-ink-3 tabular-nums">
                    <span>
                      {text.allowance} {cm(edge.allowance_mm)} {text.unitCm}
                    </span>
                    {edge.partner && (
                      <span className={edge.partner.passed ? "text-ok" : "text-bad"}>
                        {text.difference} {difference >= 0 ? "+" : ""}
                        {difference.toFixed(1)} {text.unitMm}
                      </span>
                    )}
                  </div>
                  {edge.partner && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-2">
                      <Link2 className="size-3 shrink-0 text-accent-strong" aria-hidden />
                      <span className="truncate">
                        {text.partner}: {edge.partner.label}
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-ink-3">{text.hoverHint}</p>
        </div>
      )}
    </div>
  );
}
