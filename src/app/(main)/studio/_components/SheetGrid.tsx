type SheetGridProps = { box: { minX: number; minY: number; width: number; height: number }; inches: boolean };

/** Centimetres (or inches) per minor line, and minor lines per major one. */
const STEP = { cm: 1, in: 2.54 }, MAJOR = { cm: 10, in: 4 };

/** The pattern sheet's grid (Settings ▸ Grid): a line every cm (or inch), darker every 10 cm (or 4 in), behind the pieces. */
export default function SheetGrid({ box, inches }: SheetGridProps) {
  const step = inches ? STEP.in : STEP.cm, major = inches ? MAJOR.in : MAJOR.cm;
  const lines = (from: number, size: number) => {
    const first = Math.ceil(from / step);
    return Array.from({ length: Math.floor((from + size) / step) - first + 1 }, (_, k) => first + k);
  };
  return (
    <g aria-hidden style={{ stroke: "var(--ink)", pointerEvents: "none" }}>
      {lines(box.minX, box.width).map((n) => <line key={`x${n}`} x1={n * step} x2={n * step} y1={box.minY} y2={box.minY + box.height} strokeOpacity={n % major === 0 ? 0.35 : 0.14} strokeWidth={0.06} />)}
      {lines(box.minY, box.height).map((n) => <line key={`y${n}`} y1={n * step} y2={n * step} x1={box.minX} x2={box.minX + box.width} strokeOpacity={n % major === 0 ? 0.35 : 0.14} strokeWidth={0.06} />)}
    </g>
  );
}
