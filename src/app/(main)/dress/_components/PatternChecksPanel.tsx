import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { PatternCheckResult } from "@/types/dressPattern";
import type { Dictionary } from "@/types/i18n";

type PatternChecksPanelProps = {
  checks: PatternCheckResult[];
  text: Dictionary["dress"]["checks"];
  pieceNames: Dictionary["dress"]["pattern"]["pieces"];
};

/** SPEC §8 results. Failures and warnings are listed first and never hidden. */
export default function PatternChecksPanel({ checks, text, pieceNames }: PatternChecksPanelProps) {
  const errors = checks.filter((check) => check.severity === "error");
  const warnings = checks.filter((check) => check.severity === "warning" && !check.passed);
  const passedCount = errors.filter((check) => check.passed).length;
  const sorted = [...checks].sort((a, b) => Number(a.passed) - Number(b.passed));
  const names: Record<string, string> = { ...pieceNames, ...text.subjects };
  const edges: Record<string, string> = text.edges;
  const subjectLabel = (subject: string) =>
    subject
      .split(" ↔ ")
      .map((part) => {
        const [piece, edge] = part.split(".");
        return edge ? `${names[piece] ?? piece} ${edges[edge] ?? edge}` : (names[piece] ?? piece);
      })
      .join(" ↔ ");

  return (
    <section>
      <p className="mb-2 text-[12px] text-ink-3">
        {fillTemplate(text.summary, { passed: passedCount, total: errors.length })}
        {warnings.length > 0 && ` · ${fillTemplate(text.warnings, { count: warnings.length })}`}
      </p>
      <details open={sorted.some((c) => !c.passed)}><summary className="mb-2 cursor-pointer text-xs text-ink-2">{text.title}</summary>
      <ul className="flex flex-col gap-1.5 overflow-auto pr-1">
        {sorted.map((check, index) => (
          <li key={`${check.check}-${check.subject}-${index}`} className="flex items-start gap-2 text-[12px]">
            {check.passed ? (
              <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-ok" aria-hidden />
            ) : check.severity === "error" ? (
              <CircleX className="mt-0.5 size-3.5 shrink-0 text-bad" aria-hidden />
            ) : (
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warn" aria-hidden />
            )}
            <span>
              <span className="font-semibold">{subjectLabel(check.subject)}</span> · {text.names[check.check]}
              {check.measured_mm !== undefined && (
                <span className="text-ink-3"> ({check.measured_mm.toFixed(1)} {text.unitMm})</span>
              )}
            </span>
          </li>
        ))}
      </ul></details>
    </section>
  );
}
