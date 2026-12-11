import { Download } from "lucide-react";
import DeelBlockSvg from "@/components/deel/DeelBlockSvg";
import { DEEL_SVG_IDS } from "../_features/deelSvgIds";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DeelDraft, DeelInput } from "@/types/deel";
import { downloadDeelSvg } from "../_features/downloadDeelSvg";
import DeelChecks from "./DeelChecks";
import DeelCollarSvg from "./DeelCollarSvg";
import DeelLegend from "./DeelLegend";
import DeelPiecesCard from "./DeelPiecesCard";

type DeelDrawingsProps = { draft: DeelDraft; input: DeelInput; colour: string; isHidden: boolean };

const card = "rounded-xl border border-line bg-surface p-4";
const button =
  "inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2.5 py-1 text-[12px] font-medium text-ink transition hover:border-line-strong";

/** The drafted deel: the quarter block, the whole cutting pieces and the collar, each downloadable, with the draft's checks. Kept mounted when hidden so the downloads still find the drawings. */
export default function DeelDrawings({ draft, input, colour, isHidden }: DeelDrawingsProps) {
  const text = useDictionary().deel;

  return (
    <main className={`${isHidden ? "hidden" : ""} min-w-0 flex-1 space-y-4 bg-app p-4 lg:min-h-0 lg:overflow-y-auto lg:p-6`}>
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold text-ink">{text.blockTitle}</h2>
          <button type="button" className={button} onClick={() => downloadDeelSvg(DEEL_SVG_IDS.block, "uran-deel-body.svg")}>
            <Download className="size-3.5" aria-hidden />
            {text.download}
          </button>
        </div>
        <p className="mt-3 rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-[12.5px] leading-relaxed text-ink">{text.blockNote}</p>
        <DeelBlockSvg id={DEEL_SVG_IDS.block} draft={draft} labels={text.labels} className="mt-3 h-auto max-h-[78vh] w-full" />
        <div className="mt-3">
          <DeelLegend text={text.legend} />
        </div>
      </section>

      <DeelPiecesCard input={input} colour={colour} className={card} button={button} />

      <div className="grid gap-4 md:grid-cols-2">
        <section className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[14px] font-semibold text-ink">{text.collarTitle}</h2>
            <button type="button" className={button} onClick={() => downloadDeelSvg(DEEL_SVG_IDS.collar, "uran-deel-collar.svg")}>
              <Download className="size-3.5" aria-hidden />
              {text.download}
            </button>
          </div>
          <div className="mt-3">
            <DeelCollarSvg id={DEEL_SVG_IDS.collar} collar={draft.collar} text={{ fold: text.labels.collarFold, shoulder: text.labels.collarShoulder, info: text.collarInfo }} />
          </div>
        </section>
        <section className={`${card} space-y-3`}>
          <DeelChecks checks={draft.checks} text={text.checks} />
          <p className="text-[12.5px] leading-relaxed text-ink-2">{text.noAllowance}</p>
          <p className="text-[12.5px] leading-relaxed text-ink-2">{text.source}</p>
        </section>
      </div>
    </main>
  );
}
