import { Download, Printer } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentKind, SewingStep, YardageEstimate } from "@/types/pattern";
import SewingPanel from "./SewingPanel";

export type PatternSavers = { onPrint?: () => void; onSvg: () => void; onDxf: () => void };

type PrintStepProps = { savers: PatternSavers; kind: GarmentKind; steps: SewingStep[]; yardage: YardageEstimate };

/** The last guided step: print the pattern (or save it), then the fabric to buy and the sewing order. */
export default function PrintStep({ savers, kind, steps, yardage }: PrintStepProps) {
  const t = useDictionary().steps;
  const quiet = "flex h-10 w-full items-center gap-2 rounded-md border border-line-strong px-3 text-[13px] font-medium text-ink transition hover:bg-surface-2";
  return (
    <>
      <div className="flex flex-col gap-2 p-4">
        {savers.onPrint && (
          <button type="button" onClick={savers.onPrint} className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-accent text-[15px] font-semibold text-accent-ink transition hover:brightness-105">
            <Printer className="size-5" aria-hidden />{t.printPdf}
          </button>
        )}
        <button type="button" onClick={savers.onSvg} className={quiet}><Download className="size-4" aria-hidden />{t.saveSvg}</button>
        <button type="button" onClick={savers.onDxf} className={quiet}><Download className="size-4" aria-hidden />{t.saveDxf}</button>
      </div>
      <SewingPanel kind={kind} steps={steps} yardage={yardage} />
    </>
  );
}
