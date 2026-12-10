"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { useMemo } from "react";
import type { DeelPieceLayout } from "@/lib/deel/sheet/deelPieceLayout";
import type { DeelSheet } from "@/lib/deel/sheet/deelPatternSheet";
import type { DeelDraft, DeelInput } from "@/types/deel";
import type { DeelColours, DeelDesign } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import NoteList from "./NoteList";
import PieceLayoutPanel from "./PieceLayoutPanel";

const DeelFittingViewer = dynamic(() => import("./DeelFittingViewer"), { ssr: false });

type PatternStepProps = {
  text: Dictionary["deelGenerator"]["pattern"];
  checkText: Dictionary["deel"]["checks"];
  sheet: DeelSheet;
  layout: DeelPieceLayout;
  design: DeelDesign;
  colours: DeelColours;
  input: DeelInput;
  fittingText: Dictionary["deelGenerator"]["fitting"];
  draft: DeelDraft;
  onEdit: () => void;
  onNext: () => void;
};

/** Step 3: the whole pieces in the photo's colours, the true-size quarter sheet, the draft's own checks, and how to cut and sew it. */
export default function PatternStep({ text, checkText, sheet, layout, design, colours, input, fittingText, draft, onEdit, onNext }: PatternStepProps) {
  const source = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sheet.svg)}`, [sheet.svg]);
  const failed = draft.checks.filter((check) => !check.passed);

  return (
    <div className="flex flex-col gap-10">
      <DeelFittingViewer
        text={fittingText}
        draft={draft}
        design={design}
        colours={colours}
        sleeveCm={input.measurements.sleeve}
        neckCm={input.measurements.neck}
        request={{
          measurements: { chest: input.measurements.bust, waist: DEEL_PATTERN_SETTINGS.mannequinWaist, hip: input.measurements.hip, length: Math.min(input.measurements.length, 145), sleeve: input.measurements.sleeve },
          mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" },
        }}
      />
      <PieceLayoutPanel text={text} layout={layout} design={design} />
      <div>
        <h3 className="font-display text-[26px] leading-tight font-light text-ink">{text.quarterTitle}</h3>
        <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">{text.lead}</p>
        <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white p-3 shadow-[0_1px_0_var(--line)] sm:p-6">
          <Image src={source} alt={text.previewAlt} width={sheet.width} height={sheet.height} unoptimized className="mx-auto h-auto w-full" />
        </div>
      </div>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <section aria-live="polite">
          <h3 className="text-[15px] font-semibold text-ink">{text.checksTitle}</h3>
          {failed.length === 0 ? (
            <p className="mt-2 text-[14px] text-[#3d5a2a]">✓ {text.checksOk}</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {failed.map((check) => (
                <li
                  key={check.id}
                  className={`rounded-xl px-3 py-2 text-[13.5px] leading-relaxed ${check.severity === "error" ? "bg-accent-soft text-accent" : "bg-[#efe3c8] text-gold-ink"}`}
                >
                  {checkText[check.id]}
                </li>
              ))}
            </ul>
          )}
        </section>
        <NoteList title={text.cuttingTitle} items={text.cutting} ordered />
        <NoteList title={text.assemblyTitle} items={text.assembly} ordered note={text.assemblyNote} />
        <NoteList title={text.assumptionsTitle} items={text.assumptions} />
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onEdit} className="h-11 rounded-full border border-line-strong px-6 text-[14.5px] font-medium text-ink transition hover:border-ink">
          {text.edit}
        </button>
        <button type="button" onClick={onNext} className="h-11 rounded-full bg-ink px-7 text-[14.5px] font-medium text-paper transition hover:bg-accent">
          {text.next} →
        </button>
      </div>
    </div>
  );
}
