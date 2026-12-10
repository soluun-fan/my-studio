import Image from "next/image";
import { useMemo } from "react";
import type { DeelSheet } from "@/lib/deel/sheet/deelPatternSheet";
import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";
import NoteList from "./NoteList";

type QuarterNotesProps = { text: Dictionary["deelGenerator"]["pattern"]; checkText: Dictionary["deel"]["checks"]; sheet: DeelSheet; draft: DeelDraft };

/** The true-size fold-and-cut quarter, the draft's own checks, and how to cut and sew it. */
export default function QuarterNotes({ text, checkText, sheet, draft }: QuarterNotesProps) {
  const source = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sheet.svg)}`, [sheet.svg]);
  const failed = draft.checks.filter((check) => !check.passed);

  return (
    <div className="grid gap-8">
      <div>
        <h3 className="text-[15px] font-semibold text-ink">{text.quarterTitle}</h3>
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white p-3 sm:p-6">
          <Image src={source} alt={text.previewAlt} width={sheet.width} height={sheet.height} unoptimized className="mx-auto h-auto w-full max-w-[760px]" />
        </div>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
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
    </div>
  );
}
