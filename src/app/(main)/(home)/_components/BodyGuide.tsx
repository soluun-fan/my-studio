type BodyGuideProps = { label: string; active?: string };

const HALF: [number, number][] = [
  [107, 62], [108, 76], [138, 86], [148, 100], [156, 170], [162, 246], [163, 262], [158, 269], [152, 262], [150, 246],
  [141, 172], [134, 114], [134, 132], [124, 190], [136, 232], [132, 300], [124, 332], [116, 396], [121, 405], [104, 405],
  [104, 396], [106, 322], [100, 262],
];
const OUTLINE = `M ${[...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]) => [200 - x, y])].map(([x, y]) => `${x} ${y}`).join(" L ")} Z`;

const MARKS = [
  { id: "neck", path: "M 92 72 A 8 3 0 0 0 108 72", back: "M 92 72 A 8 3 0 0 1 108 72", at: [114, 70] },
  { id: "bust", path: "M 66 124 A 34 6 0 0 0 134 124", back: "M 66 124 A 34 6 0 0 1 134 124", at: [140, 128] },
  { id: "hip", path: "M 64 232 A 36 6 0 0 0 136 232", back: "M 64 232 A 36 6 0 0 1 136 232", at: [142, 236] },
  { id: "sleeve", path: "M 108 76 L 138 86 L 148 100 L 156 170 L 162 246", at: [170, 170] },
  { id: "length", path: "M 46 70 L 46 380", at: [30, 224] },
] as const;

export default function BodyGuide({ label, active }: BodyGuideProps) {
  return (
    <svg viewBox="0 0 200 420" role="img" aria-label={label} className="h-full w-full">
      <ellipse cx="100" cy="38" rx="17" ry="22" fill="none" stroke="currentColor" strokeWidth="1" className="text-ink-3" />
      <path d={OUTLINE} fill="rgba(233,226,212,0.03)" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" className="text-ink-3" />
      {MARKS.map((mark, index) => {
        const lit = !active || active === mark.id;
        return (
          <g key={mark.id} className={`transition-opacity ${lit ? "opacity-100" : "opacity-30"}`}>
            {"back" in mark && <path d={mark.back} fill="none" stroke="var(--gold)" strokeWidth="1" strokeDasharray="2 2.5" />}
            <path d={mark.path} fill="none" stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round" />
            {mark.id === "length" && <path d="M 41 70 H 51 M 41 380 H 51" stroke="var(--gold)" strokeWidth="1.2" />}
            <circle cx={mark.at[0]} cy={mark.at[1]} r="8" fill="var(--night)" stroke="var(--gold)" strokeWidth="1" />
            <text x={mark.at[0]} y={mark.at[1] + 3.5} textAnchor="middle" fontSize="10" fill="var(--gold)" className="font-tech">
              {index + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
