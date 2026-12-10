"use client";

import { X } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useFocusOnMount } from "../_features/useFocusOnMount";
import DeelGuideCuff from "./DeelGuideCuff";
import DeelGuideMeasure from "./DeelGuideMeasure";
import DeelGuideSew from "./DeelGuideSew";
import DeelGuideVideos from "./DeelGuideVideos";

export type DeelGuideTab = "measure" | "cuff" | "sew";

type DeelGuideProps = { tab: DeelGuideTab; onTab: (tab: DeelGuideTab) => void; onClose: () => void };

const TABS: DeelGuideTab[] = ["measure", "cuff", "sew"];

/** The deel guide for a first-time maker: how to measure, how to draw the cuff, how to cut and sew, with the lessons behind it. */
export default function DeelGuide({ tab, onTab, onClose }: DeelGuideProps) {
  const text = useDictionary().deelGuide;
  const focusPanel = useFocusOnMount<HTMLDivElement>();

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 sm:items-center sm:p-4" onClick={onClose}>
      <div
        ref={focusPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deel-guide-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
        className="flex max-h-[92svh] w-full max-w-3xl flex-col rounded-t-2xl border border-line bg-surface shadow-float outline-none sm:rounded-2xl"
      >
        <header className="flex items-start gap-3 border-b border-line px-5 pt-5 pb-3">
          <div className="flex-1">
            <h2 id="deel-guide-title" className="text-[20px] font-semibold tracking-tight text-ink">
              {text.title}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{text.lead}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={text.close}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-surface-3"
          >
            <X aria-hidden className="size-5" />
          </button>
        </header>
        <div role="tablist" aria-label={text.title} className="flex gap-1 border-b border-line px-5 pt-2">
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`deel-guide-tab-${id}`}
              aria-selected={tab === id}
              aria-controls="deel-guide-panel"
              onClick={() => onTab(id)}
              className="-mb-px rounded-t-lg border-b-2 border-transparent px-3 py-2 text-[14px] font-medium text-ink-2 hover:text-ink aria-selected:border-accent aria-selected:text-ink"
            >
              {text.tabs[id]}
            </button>
          ))}
        </div>
        <div id="deel-guide-panel" role="tabpanel" aria-labelledby={`deel-guide-tab-${tab}`} className="space-y-5 overflow-y-auto px-5 py-5">
          {tab === "measure" && <DeelGuideMeasure text={text.measure} />}
          {tab === "cuff" && <DeelGuideCuff text={text.cuff} />}
          {tab === "sew" && <DeelGuideSew text={text.sew} />}
          <DeelGuideVideos title={text.videosTitle} videos={text.videos[tab]} />
          {tab !== "cuff" && <p className="text-[11.5px] leading-snug text-ink-3">{text.sources}</p>}
        </div>
      </div>
    </div>
  );
}
