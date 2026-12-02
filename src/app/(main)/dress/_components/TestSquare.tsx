import type { Point } from "@/types/pattern";

type TestSquareProps = { at: Point; size: number; label: string };

/** SPEC §4.7: a 10 cm test square to confirm the print is at 100%. */
export default function TestSquare({ at, size, label }: TestSquareProps) {
  return (
    <g>
      <rect x={at.x} y={at.y} width={size} height={size} fill="none" stroke="var(--ink)" strokeWidth={0.5} />
      <text x={at.x + size / 2} y={at.y + size / 2 + 3} fill="var(--ink-2)" fontSize={9} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}
