import type { Dictionary } from "@/types/i18n";
import type { DeelInput } from "@/types/deel";
import type { DeelFit, DeelPattern } from "@/types/deelPattern";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { DEEL_PATTERN_SETTINGS } from "../deelPatternSettings";
import { svgTextBlock } from "./svgTextBlock";
import { xmlEscape } from "./xmlEscape";

type Notes = { input: DeelInput; fit: DeelFit; pattern: DeelPattern; text: Dictionary["deelSheet"] };

const LEGEND = [
  { key: "cut", style: `stroke="#1c1917" stroke-width="0.7"` },
  { key: "sew", style: `stroke="#78716c" stroke-width="0.35" stroke-dasharray="4 2"` },
  { key: "fold", style: `stroke="#9f1d1d" stroke-width="1.2" stroke-dasharray="10 3 2 3"` },
  { key: "mark", style: `stroke="#9f1d1d" stroke-width="0.45" stroke-dasharray="1.5 2"` },
] as const;

/**
 * The sheet's notes column at (x, y), `width` mm wide: title, the measurements used, fit, seam allowances, legend,
 * the 10 cm calibration square and the "not checked by a pattern maker" note. Returns the SVG and the height used.
 */
export function svgSheetNotes({ input, fit, pattern, text }: Notes, x: number, y: number, width: number): { svg: string; height: number } {
  const parts: string[] = [];
  let at = y;
  const write = (body: string, size: number, weight = 400, gap = 4) => {
    const block = svgTextBlock(body, x, at, width, size, weight);
    parts.push(block.svg);
    at += block.height + gap;
  };

  write(text.title, 8, 700, 6);
  const { measurements, options } = input;
  const values = { ...measurements, napeToWaist: options.napeToWaist, waistToHip: options.waistToHip };
  const measured = (Object.keys(text.measurementNames) as (keyof typeof values)[])
    .map((key) => `${text.measurementNames[key]} ${values[key]} ${text.unit}`)
    .join(" · ");
  write(`${text.measuredFor}: ${measured}`, 4.5);
  write(`${text.fitLabel}: ${fillTemplate(text.fitNames[fit], { ease: DEEL_PATTERN_SETTINGS.looseBustEase })}`, 4.5);
  write(fillTemplate(text.allowanceNote, pattern.allowances), 4.5, 400, 7);

  LEGEND.forEach((item, i) => {
    const column = x + (i % 2) * (width / 2);
    const row = at + Math.floor(i / 2) * 9;
    parts.push(`<path d="M${column} ${row + 3} h22" ${item.style} fill="none"/>`);
    parts.push(`<text x="${column + 26}" y="${row + 4.5}" font-size="4.5" fill="#1c1917">${xmlEscape(text.legend[item.key])}</text>`);
  });
  at += 24;

  const side = DEEL_PATTERN_SETTINGS.calibrationMm;
  parts.push(`<rect x="${x}" y="${at}" width="${side}" height="${side}" fill="none" stroke="#1c1917" stroke-width="0.5"/>`);
  parts.push(`<text x="${x + side / 2}" y="${at + side / 2}" font-size="7" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="#1c1917">${xmlEscape(text.calibration)}</text>`);
  const hint = svgTextBlock(text.calibrationHint, x + side + 8, at, width - side - 8, 4.2);
  parts.push(hint.svg);
  at += Math.max(side, hint.height) + 8;

  write(text.disclaimer, 4.5, 700, 0);
  return { svg: parts.join(""), height: at - y };
}
