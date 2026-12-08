"use client";

import { useState } from "react";
import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";
import { profileSchema } from "@/lib/dress/schema/profileSchema";
import type { ChartMeasurements } from "@/types/dress";
import type { Dictionary } from "@/types/i18n";

type Props = { values: ChartMeasurements; text: Dictionary["workbench"]; onApply: (m: ChartMeasurements) => void };
const primary = ["bust", "waist", "hips", "topArm", "napeToWaist", "waistToKnee", "waistToFloor", "sleeveLength"];

export default function MeasurementsForm({ values, text, onApply }: Props) {
  const [errors, setErrors] = useState<string[]>([]);
  const keys = Object.keys(text.fields) as (keyof ChartMeasurements)[];
  return (
    <form key={JSON.stringify(values)} className="space-y-4 p-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const result = profileSchema.safeParse(Object.fromEntries(keys.map((key) => [key, Number(data.get(key))])));
      if (!result.success) { setErrors(result.error.issues.map((i) => String(i.path[0]))); return; }
      setErrors([]); onApply(result.data);
    }}>
      <input type="hidden" name="wrist" value={values.wrist} /><input type="hidden" name="frontShoulderToWaist" value={values.frontShoulderToWaist} />
      <p className="text-sm leading-relaxed text-ink-2">{text.measurementHelp}</p>
      {[true, false].map((isPrimary) => (
        <fieldset key={String(isPrimary)} className="space-y-2">
          <legend className="mb-3 text-sm font-semibold">{isPrimary ? text.primary : text.advanced}</legend>
          {keys.filter((key) => primary.includes(key) === isPrimary && key !== "wrist" && key !== "frontShoulderToWaist").map((key) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm text-ink-2">
              <span>{text.fields[key]}</span>
              <span className="flex shrink-0 items-center gap-1 text-xs">
                <input name={key} type="number" required step="0.05" min="0.05" max="200" defaultValue={values[key]} aria-invalid={errors.includes(key)} className="w-20 rounded-md border border-line bg-surface-2 px-2 py-1.5 text-right text-sm text-ink tabular-nums aria-invalid:border-bad" /> cm
              </span>
            </label>
          ))}
        </fieldset>
      ))}
      <p className="text-xs leading-relaxed text-ink-3">{text.derivedHelp}</p>
      {errors.length > 0 && <p role="alert" className="text-sm text-bad">{text.invalid}</p>}
      <div className="sticky bottom-0 space-y-2 border-t border-line bg-surface py-3">
        <button className="w-full rounded-md bg-accent px-3 py-2.5 text-sm font-semibold text-accent-ink" type="submit">{text.apply}</button>
        <button type="button" onClick={() => { setErrors([]); onApply(DRESS_DEMO_PROFILE_CM); }} className="w-full py-1 text-sm text-ink-2">{text.reset}</button>
      </div>
    </form>
  );
}
