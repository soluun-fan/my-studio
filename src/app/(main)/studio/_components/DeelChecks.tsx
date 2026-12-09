import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import type { DeelCheck } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";

type DeelChecksProps = { checks: DeelCheck[]; text: Dictionary["deel"]["checks"] };

/** The draft's checks that failed, or one line saying all passed. */
export default function DeelChecks({ checks, text }: DeelChecksProps) {
  const failed = checks.filter((check) => !check.passed);
  if (failed.length === 0)
    return (
      <p className="flex items-center gap-2 text-[13px] text-ink">
        <CircleCheck className="size-4 text-ok" aria-hidden />
        {text.allGood}
      </p>
    );
  return (
    <ul className="space-y-2">
      {failed.map((check) => (
        <li key={check.id} className="flex items-start gap-2 text-[13px] leading-snug text-ink">
          {check.severity === "error" ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden /> : <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />}
          {text[check.id]}
        </li>
      ))}
    </ul>
  );
}
