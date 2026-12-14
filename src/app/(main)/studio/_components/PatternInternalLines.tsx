import type { DraftedPattern } from "@/types/pattern";
import type { InternalLine } from "@/types/patternTools";
import { useInternalLines } from "../_features/useInternalLines";
export default function PatternInternalLines({ pattern, lines, active, onChange }: { pattern: DraftedPattern; lines: InternalLine[]; active: boolean; onChange: (lines: InternalLine[]) => void }) {
  const drawing = useInternalLines(lines, onChange);
  return <g>{pattern.pieces.map((piece) => <g key={piece.id} transform={`translate(${piece.origin.x - piece.bounds.minX} ${piece.origin.y - piece.bounds.minY})`}>
    {active && <path data-ui="true" d={piece.seamPath} fill="transparent" onClick={(event) => drawing.click(event, piece)} className="cursor-crosshair" />}
    {lines.filter((line) => line.pieceId === piece.id).map((line) => <g key={line.id}>
      <line x1={line.from.x} y1={line.from.y} x2={line.to.x} y2={line.to.y} stroke="currentColor" strokeWidth={0.12} strokeDasharray="0.6 0.3" pointerEvents="none" />
      {active && <line data-ui="true" x1={line.from.x} y1={line.from.y} x2={line.to.x} y2={line.to.y} stroke="transparent" strokeWidth={1.5} onClick={(event) => { event.stopPropagation(); drawing.remove(line.id); }} className="cursor-pointer" />}
    </g>)}
    {active && drawing.pending?.pieceId === piece.id && <circle data-ui="true" cx={drawing.pending.point.x} cy={drawing.pending.point.y} r={0.4} fill="var(--select)" />}
  </g>)}</g>;
}
