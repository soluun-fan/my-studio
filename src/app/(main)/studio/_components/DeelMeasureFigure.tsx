export type MeasurePart =
  "neck" | "bust" | "wrist" | "hip" | "length" | "sleeve";

const TAPE = {
  stroke: "var(--accent-strong)",
  strokeWidth: 2.4,
  fill: "none",
  strokeLinecap: "round" as const,
};
const LIMB = {
  stroke: "var(--ink-3)",
  strokeWidth: 8,
  strokeLinecap: "round" as const,
};

function tapeOf(part: MeasurePart) {
  if (part === "neck")
    return <ellipse cx={50} cy={31} rx={6.5} ry={2} {...TAPE} />;
  if (part === "bust")
    return <ellipse cx={50} cy={49} rx={18.5} ry={3} {...TAPE} />;
  if (part === "hip")
    return <ellipse cx={50} cy={84} rx={21} ry={3.5} {...TAPE} />;
  if (part === "wrist")
    return (
      <ellipse
        cx={75.4}
        cy={76}
        rx={4.6}
        ry={1.6}
        transform="rotate(12 75.4 76)"
        {...TAPE}
      />
    );
  const path = part === "length" ? "M50 29 L50 124" : "M50 29 L67 37 L77.5 84";
  const end = part === "length" ? { x: 50, y: 124 } : { x: 77.5, y: 84 };
  return (
    <>
      <path d={path} {...TAPE} strokeLinejoin="round" />
      <circle cx={50} cy={29} r={2.6} fill="var(--accent-strong)" />
      <circle cx={end.x} cy={end.y} r={2.6} fill="var(--accent-strong)" />
    </>
  );
}

/** A plain figure with the tape drawn where one deel measurement is taken. */
export default function DeelMeasureFigure({ part }: { part: MeasurePart }) {
  return (
    <svg viewBox="0 0 100 150" aria-hidden className="h-full w-full">
      <g opacity={0.32}>
        <line x1={40} y1={92} x2={39} y2={140} {...LIMB} />
        <line x1={60} y1={92} x2={61} y2={140} {...LIMB} />
        <line x1={33} y1={38} x2={24} y2={80} {...LIMB} />
        <line x1={67} y1={38} x2={76} y2={80} {...LIMB} />
        <circle cx={23.5} cy={85} r={4} fill="var(--ink-3)" />
        <circle cx={76.5} cy={85} r={4} fill="var(--ink-3)" />
        <path
          d="M33 37 Q50 32 67 37 L70 68 Q73 82 70 94 L30 94 Q27 82 30 68 Z"
          fill="var(--ink-3)"
        />
        <rect x={45} y={24} width={10} height={10} rx={3} fill="var(--ink-3)" />
        <circle cx={50} cy={16} r={10} fill="var(--ink-3)" />
      </g>
      {tapeOf(part)}
    </svg>
  );
}
