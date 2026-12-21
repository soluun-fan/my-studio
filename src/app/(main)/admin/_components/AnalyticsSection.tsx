import type { AudienceReport, JourneyReport } from "@/types/analytics";
import type { Dictionary, Locale } from "@/types/i18n";
import type { AdminQuery } from "../_features/readAdminQuery";
import AudienceCharts from "./AudienceCharts";
import JourneyFunnel from "./JourneyFunnel";
import JourneyStats from "./JourneyStats";
import RangeFilter from "./RangeFilter";
import StopChart from "./StopChart";
import StoppedTable from "./StoppedTable";

type AnalyticsSectionProps = {
  journey: JourneyReport; audience: AudienceReport; registered: number; query: AdminQuery;
  text: Dictionary["analytics"]; questions: Dictionary["onboarding"]; locale: Locale;
};

/** The chosen dates, visitors included: key figures, funnel, where people stop, who left last, and who the members are. */
export default function AnalyticsSection({ journey, audience, registered, query, text, questions, locale }: AnalyticsSectionProps) {
  return (
    <section id="analytics" aria-labelledby="analytics-title" className="scroll-mt-16 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="analytics-title" className="text-sm font-semibold text-ink">{text.title}</h2>
        <RangeFilter query={query} text={text} />
      </div>
      <JourneyStats totals={journey.totals} registered={registered} isAllTime={query.range === "all"} text={text.stats} locale={locale} />
      <div className="grid items-start gap-3 lg:grid-cols-[3fr_2fr]">
        <JourneyFunnel funnel={journey.funnel} text={text.funnel} />
        <StopChart stops={journey.stops} text={text.stops} />
      </div>
      <StoppedTable people={journey.recent} text={text} locale={locale} />
      <AudienceCharts audience={audience} text={text.audience} questions={questions} />
    </section>
  );
}
