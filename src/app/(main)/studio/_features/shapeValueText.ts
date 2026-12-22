import type { Dictionary } from "@/types/i18n";
import type { ShapeKey } from "@/types/shaping";

/** A shaped number as people say it: a length in cm, fullness as how much extra cloth there is, knot buttons counted. */
export function shapeValueText(key: ShapeKey, value: number, t: Dictionary["shaping"]): string {
  if (key === "count") return String(value);
  return key === "full" ? `+${Math.round((value - 1) * 100)}%` : `${value} ${t.cm}`;
}
