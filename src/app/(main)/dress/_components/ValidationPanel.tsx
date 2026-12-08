import { CircleCheck, CircleX } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { ValidationResult } from "@/types/dress";
import type { Dictionary } from "@/types/i18n";

type ValidationPanelProps = {
  results: ValidationResult[];
  text: Dictionary["dress"]["validation"];
  pieceNames: Dictionary["dress"]["sheet"]["pieces"];
};

/** SPEC rule: every failure is shown, never hidden. */
export default function ValidationPanel({ results, text, pieceNames }: ValidationPanelProps) {
  const passedCount = results.filter((result) => result.passed).length;

  return (
    <section>
      <p className="mb-2 text-[12px] text-ink-3">
        {fillTemplate(text.summary, { passed: passedCount, total: results.length })}
      </p>
      <ul className="flex flex-col gap-2">
        {results.map((result) => (
          <li key={`${result.pieceId}-${result.check}`} className="flex items-start gap-2 text-[12px]">
            {result.passed ? (
              <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-ok" aria-label={text.passed} />
            ) : (
              <CircleX className="mt-0.5 size-3.5 shrink-0 text-bad" aria-label={text.failed} />
            )}
            <span>
              <span className="font-semibold">{pieceNames[result.pieceId]}</span> · {text.checks[result.check]}
              {result.measured_mm !== undefined && (
                <span className="text-ink-3"> ({result.measured_mm.toFixed(2)} {text.unitMm})</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
