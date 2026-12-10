import { useRef, useState } from "react";
import { Download } from "lucide-react";
import DeelBlockSvg from "@/components/deel/DeelBlockSvg";
import type { AdultDeelDraft, AdultDeelPieceId } from "@/lib/deel/adultDeelTypes";
import { DEEL_SVG_IDS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useCanvasView } from "../_features/useCanvasView";
import type { DeelDraft } from "@/types/deel";
import { downloadDeelSvg } from "../_features/downloadDeelSvg";
import DeelChecks from "./DeelChecks";
import DeelCollarSvg from "./DeelCollarSvg";
import DeelLegend from "./DeelLegend";
import DeelPatternCanvas from "./DeelPatternCanvas";

type DeelDrawingsProps = { draft: DeelDraft; prototype: AdultDeelDraft; isHidden: boolean };

const card = "rounded-xl border border-line bg-surface p-4";
const button =
  "inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2.5 py-1 text-[12px] font-medium text-ink transition hover:border-line-strong";

/** The drafted deel: the quarter block and the collar, each downloadable, with the draft's checks. Kept mounted when hidden so the downloads still find the drawings. */
export default function DeelDrawings({ draft, prototype, isHidden }: DeelDrawingsProps) {
  const text = useDictionary().deel;
  const svgRef = useRef<SVGSVGElement>(null);
  const view = useCanvasView();
  const [selectedPiece, setSelectedPiece] = useState<AdultDeelPieceId | null>(null);

  return (
    <main className={`${isHidden ? "hidden" : ""} min-w-0 flex-1 space-y-4 bg-app p-4 lg:min-h-0 lg:overflow-y-auto lg:p-6`}>
      <p role="alert" className="rounded-lg border border-warn/40 bg-warn/10 px-4 py-3 text-[12px] leading-relaxed text-ink">{text.prototypeNotice}</p>
      <DeelPatternCanvas pattern={prototype} text={text} svgRef={svgRef} hidden={isHidden} view={view} selected={selectedPiece} onSelect={setSelectedPiece} />
      <details className={card}>
        <summary className="cursor-pointer text-[14px] font-semibold text-ink">{text.sourceDraftTitle}</summary>
        <div className="mt-4 space-y-4">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[14px] font-semibold text-ink">{text.blockTitle}</h2>
              <button type="button" className={button} onClick={() => downloadDeelSvg(DEEL_SVG_IDS.block, "uran-deel-body.svg")}>
                <Download className="size-3.5" aria-hidden />
                {text.sourceDownload}
              </button>
            </div>
            <DeelBlockSvg id={DEEL_SVG_IDS.block} draft={draft} labels={text.labels} className="mt-3 h-auto max-h-[78vh] w-full" />
            <div className="mt-3"><DeelLegend text={text.legend} /></div>
          </section>
          <div className="grid gap-4 md:grid-cols-2">
            <section className={card}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[14px] font-semibold text-ink">{text.collarTitle}</h2>
                <button type="button" className={button} onClick={() => downloadDeelSvg(DEEL_SVG_IDS.collar, "uran-deel-collar.svg")}>
                  <Download className="size-3.5" aria-hidden />
                  {text.sourceDownload}
                </button>
              </div>
              <div className="mt-3"><DeelCollarSvg id={DEEL_SVG_IDS.collar} collar={draft.collar} foldLabel={text.labels.collarFold} /></div>
            </section>
            <section className={`${card} space-y-3`}>
              <DeelChecks checks={draft.checks} text={text.checks} />
              <p className="text-[12.5px] leading-relaxed text-ink-2">{text.noAllowance}</p>
              <p className="text-[12.5px] leading-relaxed text-ink-2">{text.source}</p>
            </section>
          </div>
        </div>
      </details>
    </main>
  );
}
