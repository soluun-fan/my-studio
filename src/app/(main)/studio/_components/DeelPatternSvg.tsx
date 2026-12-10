"use client";

import type { KeyboardEvent, RefObject } from "react";
import type { Dictionary } from "@/types/i18n";
import type { AdultDeelDraft, AdultDeelPieceId } from "@/lib/deel/adultDeelTypes";
import { adultDeelPiecePath } from "@/lib/deel/adultDeelPiecePath";

type Props = {
  pattern: AdultDeelDraft;
  title: string;
  text: Dictionary["deel"];
  svgRef: RefObject<SVGSVGElement | null>;
  showDimensions: boolean;
  width: number;
  height: number;
  selected: AdultDeelPieceId | null;
  onSelect: (piece: AdultDeelPieceId) => void;
};

export default function DeelPatternSvg({ pattern, title, text, svgRef, showDimensions, width, height, selected, onSelect }: Props) {
  const activate = (event: KeyboardEvent<SVGGElement>, id: AdultDeelPieceId) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(id); }
  };
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${pattern.width} ${pattern.height}`} width={width} height={height} role="img" aria-label={title} className="shrink-0 text-[color:var(--piece-stroke,#1f2937)]">
      <defs>
        <marker id="deel-grain-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--grain,#64748b)" />
        </marker>
      </defs>
      {pattern.pieces.map((piece) => {
        const centerX = (Math.min(...piece.points.map((point) => point.x)) + Math.max(...piece.points.map((point) => point.x))) / 2;
        const centerY = (Math.min(...piece.points.map((point) => point.y)) + Math.max(...piece.points.map((point) => point.y))) / 2;
        const isSelected = selected === piece.id;
        return (
          <g key={piece.id} transform={`translate(${piece.x} ${piece.y})`} role="button" tabIndex={0} aria-pressed={isSelected} aria-label={text.pieces[piece.id]} onClick={() => onSelect(piece.id)} onKeyDown={(event) => activate(event, piece.id)} style={{ cursor: "pointer", outline: "none" }}>
            <path d={adultDeelPiecePath(piece.cutPoints)} style={{ fill: "var(--piece-fill,#fff)" }} stroke="currentColor" strokeWidth="0.08" strokeLinejoin="round" />
            {isSelected && <path data-ui="true" d={adultDeelPiecePath(piece.cutPoints)} style={{ fill: "var(--accent)", fillOpacity: 0.14, stroke: "var(--accent)" }} strokeWidth="0.35" strokeLinejoin="round" />}
            <path d={adultDeelPiecePath(piece.points)} fill="none" style={{ stroke: "var(--seam,#64748b)" }} strokeWidth="0.05" strokeDasharray="0.4 0.25" strokeLinejoin="round" />
            {piece.foldEdge && <line x1={piece.foldEdge.from.x} y1={piece.foldEdge.from.y} x2={piece.foldEdge.to.x} y2={piece.foldEdge.to.y} stroke="var(--grain,#64748b)" strokeWidth="0.08" strokeDasharray="1.4 0.7" />}
            <line x1={piece.grainline.from.x} y1={piece.grainline.from.y} x2={piece.grainline.to.x} y2={piece.grainline.to.y} stroke="var(--grain,#64748b)" strokeWidth="0.08" markerStart="url(#deel-grain-arrow)" markerEnd="url(#deel-grain-arrow)" />
            <g fill="currentColor" textAnchor="middle" pointerEvents="none">
              <text x={centerX} y={centerY - 2.1} fontSize="2" fontWeight="700">{text.pieces[piece.id]}</text>
              <text x={centerX} y={centerY - 0.4} fontSize="0.9" fontWeight="600">{text.pieces.cut[piece.id]}</text>
              {showDimensions && <text x={centerX} y={centerY + 1.2} fontSize="0.75" opacity="0.8">{text.canvas.pieceSize.replace("{width}", piece.width.toFixed(1)).replace("{height}", piece.height.toFixed(1))}</text>}
            </g>
          </g>
        );
      })}
      <rect x={pattern.width - 7} y={pattern.height - 7} width="5" height="5" fill="none" stroke="currentColor" strokeWidth="0.08" />
      <text x={pattern.width - 7} y={pattern.height - 8} fontSize="0.9" fill="currentColor">{text.canvas.square}</text>
    </svg>
  );
}
