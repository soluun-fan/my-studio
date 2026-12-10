import type { DeelDesign } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import type { DeelResult } from "../_features/useDeelGenerator";
import ExportOptions from "./ExportOptions";
import PieceLayoutPanel from "./PieceLayoutPanel";
import QuarterNotes from "./QuarterNotes";

type PatternTabProps = { text: Pick<Dictionary, "deelGenerator" | "deelSheet" | "deel">; result: DeelResult; design: DeelDesign };

const FOLD = "group rounded-2xl border border-line bg-[#fbf8f2] px-5 py-4 [&_summary]:cursor-pointer";

/** The pieces, large, with the SVG download; printing and the fold-and-cut quarter with its notes fold away below. */
export default function PatternTab({ text, result, design }: PatternTabProps) {
  const t = text.deelGenerator;
  return (
    <div className="grid gap-4">
      <PieceLayoutPanel text={t.pattern} download={t.results.download} layout={result.layout} design={design} />
      <details className={FOLD}>
        <summary className="text-[15px] font-medium text-ink">{t.results.printTitle}</summary>
        <div className="mt-4">
          <ExportOptions text={t.export} sheetText={text.deelSheet} sheet={result.sheet} />
        </div>
      </details>
      <details className={FOLD}>
        <summary className="text-[15px] font-medium text-ink">{t.results.foldTitle}</summary>
        <div className="mt-4">
          <QuarterNotes text={t.pattern} checkText={text.deel.checks} sheet={result.sheet} draft={result.draft} />
        </div>
      </details>
    </div>
  );
}
