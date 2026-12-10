import type { Dictionary } from "@/types/i18n";

type DeelCuffFigureProps = {
  labels: Dictionary["deelGuide"]["cuff"]["figure"];
};

const LABEL = {
  fontSize: 9.5,
  fill: "var(--ink-2)",
  textAnchor: "middle" as const,
};

/** A sketch of the cuff steps (not to scale): base, sides, centre rise and tip, with the cm the steps give. */
export default function DeelCuffFigure({ labels }: DeelCuffFigureProps) {
  return (
    <svg
      viewBox="0 0 170 160"
      aria-hidden
      className="h-auto w-full max-w-[260px]"
    >
      <path
        d="M25 130 L25 100 C27 72 52 42 85 30 C112 44 138 72 145 100 L145 130 Q85 120 25 130 Z"
        fill="var(--surface-3)"
        stroke="var(--accent-strong)"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <line
        x1={85}
        y1={130}
        x2={85}
        y2={30}
        stroke="var(--ink-3)"
        strokeWidth={0.8}
        strokeDasharray="3 3"
      />
      <circle cx={85} cy={118} r={2.2} fill="var(--accent-strong)" />
      <circle cx={85} cy={30} r={2.2} fill="var(--accent-strong)" />
      <text x={85} y={148} {...LABEL}>
        {labels.width}
      </text>
      <text x={12} y={118} {...LABEL}>
        {labels.side}
      </text>
      <text x={99} y={114} {...LABEL}>
        {labels.rise}
      </text>
      <text x={101} y={78} {...LABEL}>
        {labels.tip}
      </text>
      <text x={14} y={70} {...LABEL} fontWeight={600}>
        {labels.back}
      </text>
      <text x={158} y={70} {...LABEL} fontWeight={600}>
        {labels.front}
      </text>
    </svg>
  );
}
