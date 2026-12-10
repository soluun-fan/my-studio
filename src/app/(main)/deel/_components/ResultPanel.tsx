"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import type { Dictionary } from "@/types/i18n";
import type { DeelLook, DeelResult } from "../_features/useDeelGenerator";
import PatternTab from "./PatternTab";

const DeelFittingViewer = dynamic(() => import("./DeelFittingViewer"), { ssr: false });

type ResultPanelProps = { text: Pick<Dictionary, "deelGenerator" | "deelSheet" | "deel">; result: DeelResult | null; look: DeelLook };
type Tab = "fitting" | "pattern";

/** The result: the deel worn in 3D or its pattern, as two tabs; a short prompt until a pattern exists. */
export default function ResultPanel({ text, result, look }: ResultPanelProps) {
  const [tab, setTab] = useState<Tab>("fitting");
  const t = text.deelGenerator.results;
  if (!result)
    return (
      <div className="grid min-h-[320px] place-items-center rounded-2xl border border-dashed border-line-strong bg-[#f7f3ea] p-8 text-center lg:min-h-[640px]">
        <p className="max-w-[36ch] text-[15px] leading-relaxed text-ink-2">{t.empty}</p>
      </div>
    );

  const { measurements } = result.input;
  return (
    <section aria-label={t.tabs[tab]}>
      <div role="tablist" className="mb-4 inline-flex gap-1 rounded-full border border-line bg-white p-1">
        {(["fitting", "pattern"] as const).map((name) => (
          <button
            key={name}
            role="tab"
            type="button"
            aria-selected={tab === name}
            onClick={() => setTab(name)}
            className={`h-10 rounded-full px-5 text-[14px] font-medium transition ${tab === name ? "bg-ink text-paper" : "text-ink hover:bg-[#efe9dd]"}`}
          >
            {t.tabs[name]}
          </button>
        ))}
      </div>
      {tab === "fitting" ? (
        <DeelFittingViewer
          text={text.deelGenerator.fitting}
          draft={result.draft}
          design={look.design}
          colours={look.colours}
          sleeveCm={measurements.sleeve}
          neckCm={measurements.neck}
          request={{
            measurements: { chest: measurements.bust, waist: DEEL_PATTERN_SETTINGS.mannequinWaist, hip: measurements.hip, length: Math.min(measurements.length, 145), sleeve: measurements.sleeve },
            mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed", height: result.heightCm },
          }}
        />
      ) : (
        <PatternTab text={text} result={result} design={look.design} />
      )}
    </section>
  );
}
