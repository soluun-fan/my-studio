import type { Notch } from "@/types/pattern";

type NotchMarkProps = { notch: Notch; length: number };

/** Ends rounded to 1e-6 cm: Node and the browser differ in trig's last digit, which broke hydration on every studio page. */
const fixed = (value: number) => Math.round(value * 1e6) / 1e6;

/** Short snip line(s) crossing the seam allowance, perpendicular to the edge. */
export default function NotchMark({ notch, length }: NotchMarkProps) {
  const tangent = { x: Math.cos(notch.angle), y: Math.sin(notch.angle) };
  const normal = { x: tangent.y, y: -tangent.x };
  const shifts = notch.count === 2 ? [-0.3, 0.3] : [0];

  return (
    <g stroke="currentColor" strokeWidth={0.07} strokeLinecap="round">
      {shifts.map((shift) => {
        const x = notch.at.x + tangent.x * shift;
        const y = notch.at.y + tangent.y * shift;
        return (
          <line
            key={shift}
            x1={fixed(x - normal.x * 0.15)}
            y1={fixed(y - normal.y * 0.15)}
            x2={fixed(x + normal.x * (length + 0.05))}
            y2={fixed(y + normal.y * (length + 0.05))}
          />
        );
      })}
    </g>
  );
}
