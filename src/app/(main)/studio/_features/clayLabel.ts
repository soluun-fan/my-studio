import type { Dictionary } from "@/types/i18n";
import type { ClayControl } from "@/types/shaping";

/** What a clay drag changes and by how much, as a tape reads it: "Waist −3 cm", "Length +4.5 cm". */
export function clayLabel(control: ClayControl, change: number, t: Dictionary["shaping"]["clay"]): string {
  const name = control.kind === "girth" ? t.girths[control.key] : t.controls[control.kind];
  const amount = Math.round(Math.abs(change) * 10) / 10, sign = change > 0 ? "+" : change < 0 ? "−" : "±";
  return `${name} ${sign}${amount} ${t.cm}`;
}
