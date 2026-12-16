"use client";

import { useMemo } from "react";
import type { ChartMeasurements } from "@/types/dress";
import type { DressDesign } from "@/types/dressPattern";
import type { Dictionary } from "@/types/i18n";
import { chartSizeOf } from "../_features/chartSizeOf";
import { sizeChoices } from "../_features/sizeChoices";

type Props = { design: DressDesign; measurements: ChartMeasurements; text: Dictionary["dress"]["measurements"]["sizes"]; onPick: (m: ChartMeasurements) => void };

/** Standard size (plan B10): picking a chart size sets the measurements; the picker reads "custom" when they match none. */
export default function SizePicker({ design, measurements, text, onPick }: Props) {
  const choices = useMemo(() => sizeChoices(design), [design]);
  const current = chartSizeOf(measurements) ?? "custom";
  return (
    <div className="space-y-2 border-b border-line p-4">
      <label className="flex items-center justify-between gap-3 text-sm font-semibold">{text.label}
        <select value={current} onChange={(event) => { const choice = choices.find(({ size }) => size === event.target.value); if (choice) onPick(choice.measurements); }} className="w-40 rounded-md border border-line bg-surface-2 p-2 text-sm font-normal">
          <option value="custom" disabled>{text.custom}</option>
          {choices.map(({ size, drafts }) => <option key={size} value={size} disabled={!drafts}>{(drafts ? text.option : text.refused).replace("{size}", size)}</option>)}
        </select>
      </label>
      <p className="text-xs leading-relaxed text-ink-3">{text.note}</p>
    </div>
  );
}
