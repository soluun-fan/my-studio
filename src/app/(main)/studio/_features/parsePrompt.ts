import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec, MeasurementKey, PromptTag } from "@/types/pattern";
import { detectGarmentKind } from "./detectGarmentKind";

/** Words for each measurement, English and Mongolian, used to read numbers like "chest 100" / "цээж 100". */
const MEASUREMENT_WORDS: Record<MeasurementKey, string> = {
  chest: "chest|цээж",
  waist: "waist|бэлхүүс",
  hip: "hip|ташаа",
  length: "length|урт",
  sleeve: "sleeve|ханцуй",
  shoulder: "shoulder|мөрний өргөн",
};

/** Mock "AI" analyzer: reads style keywords (EN + MN) and explicit numbers, returns the new spec and what it found. */
export function parsePrompt(prompt: string, start: GarmentSpec): { spec: GarmentSpec; tags: PromptTag[] } {
  const text = prompt.toLowerCase();
  const named = detectGarmentKind(text);
  const current = named ? applyGarmentKind(start, named) : start;
  const measurements = { ...current.measurements };
  const style = { ...current.style };
  const tags: PromptTag[] = [];

  if (/slim|fitted|tight|бариу|нарийн|наалдсан/.test(text)) style.fit = "slim";
  else if (/oversize|boxy|baggy|loose|том|өргөн|унжуу/.test(text)) style.fit = "oversized";
  else if (/regular|relaxed|classic|сул|энгийн/.test(text)) style.fit = "regular";
  tags.push({ field: "fit", value: style.fit });

  if (/v[\s-]?neck|v[\s-]?зах|ви зах/.test(text)) style.neckline = "vneck";
  else if (/crew|round|дугуй/.test(text)) style.neckline = "crew";
  tags.push({ field: "neckline", value: style.neckline });

  if (/long[\s-]?sleeve|урт ханцуй/.test(text)) measurements.sleeve = 60;
  else if (/3\/4|three[\s-]quarter|дунд ханцуй/.test(text)) measurements.sleeve = 42;
  else if (/short[\s-]?sleeve|богино ханцуй/.test(text)) measurements.sleeve = 22;
  if (measurements.sleeve !== current.measurements.sleeve) tags.push({ field: "sleeve", value: measurements.sleeve });

  if (/crop|богино цамц|богино подволк/.test(text)) measurements.length = 52;
  else if (/longline|tunic|урт цамц|урт подволк/.test(text)) measurements.length = 84;
  if (measurements.length !== current.measurements.length) tags.push({ field: "length", value: measurements.length });

  for (const field of KIND_MEASUREMENT_FIELDS[garmentKind(current)]) {
    const match = text.match(new RegExp(`(?:${MEASUREMENT_WORDS[field.key]})\\D{0,4}(\\d{2,3})`));
    if (!match) continue;
    const value = Math.min(field.max, Math.max(field.min, Number(match[1])));
    measurements[field.key] = value;
    tags.push({ field: field.key, value });
  }

  if (/knit|jersey|tee|t-shirt|подволк|сүлжмэл/.test(text)) tags.push({ field: "knit" });

  return { spec: { kind: current.kind, measurements, style }, tags };
}
