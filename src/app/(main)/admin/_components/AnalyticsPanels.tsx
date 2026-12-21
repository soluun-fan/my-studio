import type { AudienceReport, JourneyReport } from "@/types/analytics";
import type { Dictionary, Locale } from "@/types/i18n";
import AudienceCharts from "./AudienceCharts";
import JourneyFunnel from "./JourneyFunnel";
import JourneyStats from "./JourneyStats";
import StopChart from "./StopChart";
import StoppedTable from "./StoppedTable";

type AnalyticsPanelsProps = {
  journey: JourneyReport; audience: AudienceReport; registered: number | null; isAllTime: boolean;
  text: Dictionary["analytics"]; questions: Dictionary["onboarding"]; locale: Locale;
};

/** The analytics of the chosen dates: key figures, funnel, where people stop, who left last, and who the members are. */
export default function AnalyticsPanels({ journey, audience, registered, isAllTime, text, questions, locale }: AnalyticsPanelsProps) {
  return (
    <>
      <JourneyStats totals={journey.totals} registered={registered} isAllTime={isAllTime} text={text.stats} locale={locale} />
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <JourneyFunnel funnel={journey.funnel} text={text.funnel} />
        <StopChart stops={journey.stops} text={text.stops} />
      </div>
      <StoppedTable people={journey.recent} text={text} locale={locale} />
      <AudienceCharts audience={audience} text={text.audience} questions={questions} />
    </>
  );
}
