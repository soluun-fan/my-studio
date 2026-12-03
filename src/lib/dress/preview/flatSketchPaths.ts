import type { DressDesign } from "@/types/dressPattern";

/** Sketch units: a 160 × 240 box, centre front on x = 80, waist seam at y = 90. */
const CX = 80;
const WAIST_Y = 90;
const HALF_WAIST = { fitted: 19, semi_fitted: 22, relaxed: 25 } as const;
const HEM_Y = { mini: 148, knee: 170, midi: 194, ankle: 220, floor: 232 } as const;
const FLARE = { straight: 0.05, gathered: 0.35, half_circle: 0.45, full_circle: 0.75 } as const;
const FOLDS = { straight: 0, gathered: 7, half_circle: 4, full_circle: 6 } as const;

export type FlatSketch = { bodice: string; sleeves: string; skirt: string; waistSeam: string; folds: string[]; viewBox: string };

/**
 * A fashion "flat" (front view) drawn from the design choices. Illustration only: it is not pattern
 * geometry and never feeds the engine (SPEC: geometry comes only from the drafting modules).
 */
export function flatSketchPaths(design: DressDesign): FlatSketch {
  const w = HALF_WAIST[design.fit];
  const hemY = HEM_Y[design.length];
  const height = hemY - WAIST_Y;
  const hem = Math.max(w + height * FLARE[design.skirt], design.skirt === "straight" ? 27 : 0);
  const side = (sign: number) => CX + sign * w;
  const hemX = (sign: number) => CX + sign * hem;

  const bodice = [
    `M ${CX - 10} 20`,
    `Q ${CX} 44 ${CX + 10} 20`,
    `L ${CX + 23} 24`,
    `Q ${CX + 16} 44 ${CX + 26} 58`,
    `L ${side(1)} ${WAIST_Y}`,
    `L ${side(-1)} ${WAIST_Y}`,
    `L ${CX - 26} 58`,
    `Q ${CX - 16} 44 ${CX - 23} 24`,
    "Z",
  ].join(" ");

  const hipY = WAIST_Y + Math.min(22, height * 0.35);
  const sideCurve = (sign: number) =>
    design.skirt === "straight"
      ? `Q ${CX + sign * 27} ${hipY - 6} ${CX + sign * 27} ${hipY} L ${hemX(sign)} ${hemY}`
      : `Q ${side(sign) + sign * 4} ${WAIST_Y + height * 0.3} ${hemX(sign)} ${hemY}`;
  const upCurve = (sign: number) =>
    design.skirt === "straight"
      ? `L ${CX + sign * 27} ${hipY} Q ${CX + sign * 27} ${hipY - 6} ${side(sign)} ${WAIST_Y}`
      : `Q ${side(sign) + sign * 4} ${WAIST_Y + height * 0.3} ${side(sign)} ${WAIST_Y}`;
  const hemSag = design.skirt === "straight" ? 2 : 4 + hem * 0.08;

  const skirt = [
    `M ${side(-1)} ${WAIST_Y}`,
    `L ${side(1)} ${WAIST_Y}`,
    sideCurve(1),
    `Q ${CX} ${hemY + hemSag} ${hemX(-1)} ${hemY}`,
    upCurve(-1),
    "Z",
  ].join(" ");

  const count = FOLDS[design.skirt];
  const startY = design.skirt === "gathered" ? WAIST_Y + 2 : WAIST_Y + height * 0.35;
  const folds = Array.from({ length: count }, (_, index) => {
    const t = (index + 1) / (count + 1) - 0.5;
    const topX = CX + t * 2 * (design.skirt === "gathered" ? w : w + (hem - w) * 0.35);
    const bottomX = CX + t * 2 * hem * 0.92;
    return `M ${topX} ${startY} L ${bottomX} ${hemY + hemSag * (1 - 4 * t * t) - 1}`;
  });

  const sleeveLength = { sleeveless: 0, short: 20, elbow: 40, three_quarter: 60, long: 80 }[design.sleeve];
  const sleeves = sleeveLength ? [-1, 1].map((sign) => {
    const x = (n: number) => CX + sign * n;
    return `M ${x(23)} 24 Q ${x(33)} 23 ${x(36)} 36 L ${x(36 + sleeveLength * 0.25)} ${40 + sleeveLength} L ${x(25 + sleeveLength * 0.25)} ${43 + sleeveLength} L ${x(26)} 58 Q ${x(16)} 44 ${x(23)} 24 Z`;
  }).join(" ") : "";
  const halfView = Math.max(hem + 8, 40);

  return {
    bodice, sleeves,
    skirt,
    waistSeam: `M ${side(-1)} ${WAIST_Y} L ${side(1)} ${WAIST_Y}`,
    folds,
    viewBox: `${CX - Math.max(halfView, 68)} ${design.garment === "skirt" ? 80 : 12} ${2 * Math.max(halfView, 68)} ${hemY + 6 - (design.garment === "skirt" ? 68 : 0)}`,
  };
}
