import type { Dictionary } from "@/types/i18n";
import type { ShapeKey } from "@/types/shaping";

/** A shaped number as people say it: a length in cm, fullness as how much extra cloth there is. */
export function shapeValueText(key: ShapeKey, value: number, t: Dictionary["shaping"]): string {
  return key === "full" ? `+${Math.round((value - 1) * 100)}%` : `${value} ${t.cm}`;
}
