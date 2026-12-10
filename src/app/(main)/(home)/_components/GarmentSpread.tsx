"use client";

import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";
import type { DeelShapes } from "../_features/deelShapes";
import { useInView } from "../_features/useInView";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";
import SpreadDrawing from "./SpreadDrawing";

type GarmentSpreadProps = { text: Dictionary["homeStory"]["spread"]; shapes: DeelShapes; points: DeelDraft["points"] };

const cm = (mm: number) => (mm / 10).toFixed(1).replace(/\.0$/, "");

/** Garment → pattern: a magazine spread whose gutter is the deel's centre fold. */
export default function GarmentSpread({ text, shapes, points }: GarmentSpreadProps) {
  const { observe, shown } = useInView<HTMLElement>(0.2);
  const values = [points.A1.x, points.C.y, points.B.y];

  return (
    <section id="garment" ref={observe} data-shown={shown} aria-labelledby="garment-title" className="scroll-mt-16 border-t border-line">
      <div className="mx-auto max-w-[1440px] px-4 pt-20 pb-10 sm:px-8 lg:pt-28">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Kicker>{text.kicker}</Kicker>
            <DisplayTitle id="garment-title" title={text.title} accent={text.titleAccent} stacked className="mt-6 text-[clamp(44px,6vw,96px)] leading-[0.92]" />
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-14">
            <p className="max-w-[46ch] text-[16.5px] leading-relaxed text-pretty text-ink-2">{text.body}</p>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {text.facts.map((fact, index) => (
                <div key={fact.label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-3">
                  <dt className="text-[14px] text-ink">
                    {fact.label}
                    <span className="block font-tech text-[12.5px] text-ink-3">{fact.rule}</span>
                  </dt>
                  <dd className="font-display text-[30px] leading-none text-ink tabular-nums">
                    {cm(values[index])}
                    <span className="ml-1 font-sans text-[13px] text-ink-3">{text.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-[1040px] lg:mt-20">
          <SpreadDrawing shapes={shapes} points={points} labels={{ garment: text.garmentLabel, pattern: text.patternLabel, fold: text.foldLabel, unit: text.unit }} />
        </div>
      </div>
    </section>
  );
}
