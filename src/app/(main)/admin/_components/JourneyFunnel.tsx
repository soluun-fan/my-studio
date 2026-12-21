import { Fragment } from "react";
import { ArrowDown } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { JourneyReport } from "@/types/analytics";
import type { Dictionary } from "@/types/i18n";
import { biggestDrop } from "../_features/biggestDrop";
import { formatShare } from "../_features/formatShare";
import AdminCard from "./AdminCard";

type JourneyFunnelProps = { funnel: JourneyReport["funnel"]; text: Dictionary["analytics"]["funnel"] };

/** The six steps as bars against all visitors; between two bars, how many went on and how many left. */
export default function JourneyFunnel({ funnel, text }: JourneyFunnelProps) {
  const visitors = funnel[0].people;
  const worst = biggestDrop(funnel);
  if (visitors === 0) return <AdminCard title={text.title}><p className="px-4 py-6 text-[13px] text-ink-2">{text.empty}</p></AdminCard>;
  return (
    <AdminCard title={text.title} note={text.note}>
      <ol className="px-4 py-4 text-[13px]">
        {funnel.map(({ step, people }, index) => {
          const before = index === 0 ? 0 : funnel[index - 1].people;
          const lost = before - people;
          return (
            <Fragment key={step}>
              {index > 0 && (
                <li className="flex flex-wrap items-center gap-x-2 py-1.5 text-[12px] text-ink-2 sm:pl-48">
                  <ArrowDown className="size-3.5 text-ink-3" aria-hidden />
                  <span>{fillTemplate(text.went, { share: formatShare(people, before) })}</span>
                  <span className={index === worst ? "font-semibold text-warn" : ""}>
                    · {fillTemplate(text.left, { share: formatShare(lost, before), count: lost })}{index === worst && ` · ${text.biggest}`}
                  </span>
                </li>
              )}
              <li className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[11rem_1fr_6rem]">
                <span className="font-medium">{index + 1}. {text.steps[step]}</span>
                <span aria-hidden className="h-5 rounded-r bg-surface-2">
                  <span className="block h-full rounded-r bg-accent" style={{ width: `${(people / visitors) * 100}%` }} />
                </span>
                <span className="tabular-nums"><strong className="font-semibold">{people}</strong> <span className="text-ink-2">{formatShare(people, visitors)}</span></span>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </AdminCard>
  );
}
