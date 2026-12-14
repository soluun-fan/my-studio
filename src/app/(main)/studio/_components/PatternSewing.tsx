import { useMemo, useState } from "react";
import { patternSeamPairs } from "@/lib/pattern/patternSeamPairs";
import type { PatternSeamEdge } from "@/lib/pattern/patternSeamPairs";
import type { DraftedPattern } from "@/types/pattern";
import { useDictionary } from "@/lib/i18n/useDictionary";
export default function PatternSewing({ pattern, scale }: { pattern: DraftedPattern; scale: number }) {
  const pairs = useMemo(() => patternSeamPairs(pattern), [pattern]);
  const [selected, setSelected] = useState<string | null>(null);
  const t = useDictionary().tools;
  const points = (edge: PatternSeamEdge) => {
    const piece = pattern.pieces.find((p) => p.id === edge.pieceId)!;
    return edge.points.map((p) => ({ x: p.x + piece.origin.x - piece.bounds.minX, y: p.y + piece.origin.y - piece.bounds.minY }));
  };
  return <g data-ui="true">{pairs.map(({ a, b }, index) => {
    const active = selected === `${a.pieceId}:${a.edge}` || selected === `${b.pieceId}:${b.edge}`;
    const left = points(a), right = points(b), from = left[Math.floor(left.length / 2)], to = right[Math.floor(right.length / 2)];
    const color = `var(--piece-${index % 5 + 1})`;
    return <g key={index}>{[a, b].map((edge, side) => <polyline key={side} points={(side ? right : left).map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={active ? color : "var(--select)"} strokeWidth={active ? 0.6 : 0.25} style={{ cursor: "pointer" }} onClick={() => setSelected(`${edge.pieceId}:${edge.edge}`)} />)}
      {active && <g pointerEvents="none">
        <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} strokeWidth={0.15} strokeDasharray="0.5 0.5" />
        <text x={from.x} y={from.y - 1} fontSize={12 / scale} fill="var(--ink)">{a.length.toFixed(1)} {t.cm}</text>
        <text x={to.x} y={to.y - 1} fontSize={12 / scale} fill="var(--ink)">{b.length.toFixed(1)} {t.cm}</text>
        <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2} fontSize={11 / scale} fill="var(--ink)">{t.difference}: {(a.length - b.length).toFixed(1)} {t.cm}</text>
      </g>}
    </g>;
  })}</g>;
}
