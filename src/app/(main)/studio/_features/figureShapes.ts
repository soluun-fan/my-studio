import type { Wearer, WizardFieldId } from "@/types/pattern";

/** A measuring line on the figure: dashed path plus where its number badge sits. */
export type FigureLine = { d: string; badge: { x: number; y: number } };
type Figure = {
  body: string;
  detail: string | null;
  /** Tee outline drawn over the body on the lengths step, with short or long sleeves. */
  tee: { short: string; long: string };
  lines: Partial<Record<WizardFieldId, FigureLine>>;
};

const ACROSS_BADGE_X = 166;

/**
 * Front-view figures (viewBox 0 0 200 360, head at the top) for the measurement dialog, with one line per question:
 * girths go round the body at the place EN 13402-1 names; lengths run from the side of the neck or the shoulder tip.
 */
export const FIGURES: Record<Wearer, Figure> = {
  woman: {
    body: "M 91 74 Q 88 86 62 90 Q 52 93 52 112 L 45 204 Q 46 214 52 212 L 59 132 L 63 128 Q 57 165 70 196 Q 55 222 58 248 L 68 348 L 97 348 L 100 266 L 103 348 L 132 348 L 142 248 Q 145 222 130 196 Q 143 165 137 128 L 141 132 L 148 212 Q 154 214 155 204 L 148 112 Q 148 93 138 90 Q 112 86 109 74 Z",
    detail: "M 74 148 Q 86 162 98 154 M 126 148 Q 114 162 102 154",
    tee: {
      short: "M 91 76 Q 100 86 109 76 L 140 89 L 157 130 L 140 138 L 137 126 L 140 262 L 60 262 L 63 126 L 60 138 L 43 130 L 60 89 Z",
      long: "M 91 76 Q 100 86 109 76 L 140 89 L 157 204 L 146 206 L 137 126 L 140 262 L 60 262 L 63 126 L 54 206 L 43 204 L 60 89 Z",
    },
    lines: {
      bust: { d: "M 61 156 Q 100 163 139 156 L 157 156", badge: { x: ACROSS_BADGE_X, y: 156 } },
      waistWoman: { d: "M 70 196 Q 100 201 130 196 L 157 196", badge: { x: ACROSS_BADGE_X, y: 196 } },
      hip: { d: "M 58 246 Q 100 252 142 246 L 157 246", badge: { x: ACROSS_BADGE_X, y: 246 } },
      length: { d: "M 92 80 L 92 262 M 86 262 L 98 262", badge: { x: 106, y: 200 } },
      sleeveShort: { d: "M 57 84 L 39 127", badge: { x: 32, y: 96 } },
      sleeveLong: { d: "M 57 84 L 39 202", badge: { x: 30, y: 140 } },
    },
  },
  man: {
    body: "M 91 74 Q 88 86 55 90 Q 45 93 45 112 L 39 204 Q 40 214 46 212 L 56 134 L 59 130 Q 57 170 64 198 Q 60 226 63 248 L 70 348 L 97 348 L 100 266 L 103 348 L 130 348 L 137 248 Q 140 226 136 198 Q 143 170 141 130 L 144 134 L 154 212 Q 160 214 161 204 L 155 112 Q 155 93 145 90 Q 112 86 109 74 Z",
    detail: null,
    tee: {
      short: "M 91 76 Q 100 86 109 76 L 146 89 L 163 130 L 146 138 L 142 128 L 142 262 L 58 262 L 58 128 L 54 138 L 37 130 L 54 89 Z",
      long: "M 91 76 Q 100 86 109 76 L 146 89 L 161 204 L 150 206 L 142 128 L 142 262 L 58 262 L 58 128 L 50 206 L 39 204 L 54 89 Z",
    },
    lines: {
      chest: { d: "M 59 150 Q 100 157 141 150 L 157 150", badge: { x: ACROSS_BADGE_X, y: 150 } },
      waistMan: { d: "M 64 198 Q 100 203 136 198 L 157 198", badge: { x: ACROSS_BADGE_X, y: 198 } },
      seat: { d: "M 63 246 Q 100 252 137 246 L 157 246", badge: { x: ACROSS_BADGE_X, y: 246 } },
      length: { d: "M 92 80 L 92 262 M 86 262 L 98 262", badge: { x: 106, y: 200 } },
      sleeveShort: { d: "M 51 84 L 33 127", badge: { x: 26, y: 96 } },
      sleeveLong: { d: "M 51 84 L 35 202", badge: { x: 24, y: 140 } },
    },
  },
};
