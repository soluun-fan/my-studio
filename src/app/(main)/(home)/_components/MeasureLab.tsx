"use client";

import { useState } from "react";
import { DEEL_DEMO_RANGES } from "../_features/deelDemoRanges";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { DeelMeasurementsCm } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";
import { deelShapes } from "../_features/deelShapes";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";
import MeasureDrawing from "./MeasureDrawing";
import MeasureGuide from "./MeasureGuide";
import MeasureReadout from "./MeasureReadout";
import MeasureSlider from "./MeasureSlider";
import PrimaryAction from "./PrimaryAction";

type MeasureLabProps = {
  action: string;
  text: Dictionary["homeStory"]["measure"];
  checkText: Dictionary["deel"]["checks"];
  guide: Dictionary["homeFeatures"]["guide"];
  hints: Dictionary["deelGenerator"]["measure"]["fields"];
  soon: string;
};

const FIELDS = ["bust", "hip", "neck", "length", "sleeve"] as const;
const example = deelShapes(draftDeel(DEEL_DEMO_INPUT));

/** Dark lab band: five sliders drive the real deel engine (draftDeel) and the pattern redraws at once. */
export default function MeasureLab({ action, text, checkText, guide, hints, soon }: MeasureLabProps) {
  const [measurements, setMeasurements] = useState<DeelMeasurementsCm>(DEEL_DEMO_INPUT.measurements);
  const input = { measurements, options: DEEL_DEMO_INPUT.options };
  const draft = draftDeel(deelInputSchema.safeParse(input).success ? input : DEEL_DEMO_INPUT);
  const shapes = deelShapes(draft);

  return (
    <section id="measure" aria-labelledby="measure-title" className="night scroll-mt-16">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <Kicker>{text.kicker}</Kicker>
          <DisplayTitle id="measure-title" title={text.title} accent={text.titleAccent} stacked className="mt-6 text-[clamp(40px,4.6vw,72px)] leading-[0.95]" />
          <p className="mt-6 max-w-[40ch] text-[15.5px] leading-relaxed text-ink-2">{text.body}</p>
          <div className="mt-8 border-t border-line">
            {FIELDS.map((field) => (
              <MeasureSlider
                key={field}
                id={`measure-${field}`}
                label={text.fields[field]}
                value={measurements[field]}
                min={DEEL_DEMO_RANGES[field].min}
                max={DEEL_DEMO_RANGES[field].max}
                unit={text.unit}
                onChange={(value) => setMeasurements({ ...measurements, [field]: value })}
              />
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <PrimaryAction label={action} tone="bone" />
            <button type="button" onClick={() => setMeasurements(DEEL_DEMO_INPUT.measurements)} className="text-[14px] text-ink-2 underline-offset-4 hover:text-ink hover:underline">
              {text.reset}
            </button>
          </div>
        </div>
        <div className="space-y-10 lg:col-span-8">
          <MeasureDrawing shapes={shapes} example={example} points={draft.points} label={text.title} />
          <MeasureReadout draft={draft} text={text} checkText={checkText} />
        </div>
        <div className="lg:col-span-12">
          <MeasureGuide text={guide} labels={text.fields} hints={hints} soon={soon} />
        </div>
      </div>
    </section>
  );
}
