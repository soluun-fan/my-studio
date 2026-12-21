import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { JourneyReport, StopStage } from "@/types/analytics";
import type { Dictionary } from "@/types/i18n";
import AdminCard from "./AdminCard";
import BarList from "./BarList";

type StopChartProps = { stops: JourneyReport["stops"]; text: Dictionary["analytics"]["stops"] };

const BEFORE_UPLOAD: StopStage[] = ["visit", "signed_in"];

/** How many people stopped at each stage, in the order of the journey, and the commonest one (when one stands out) once a photo was uploaded. */
export default function StopChart({ stops, text }: StopChartProps) {
  const total = stops.reduce((sum, stop) => sum + stop.people, 0);
  const [most, second] = stops.filter((stop) => stop.people > 0 && !BEFORE_UPLOAD.includes(stop.stage)).sort((a, b) => b.people - a.people);
  return (
    <AdminCard title={text.title} note={text.note}>
      <div className="flex flex-col gap-4 p-4">
        {total === 0 ? (
          <p className="text-[13px] text-ink-2">{text.empty}</p>
        ) : (
          <>
            {most && most.people > (second?.people ?? 0) && <p className="text-[13px] font-medium text-warn">{fillTemplate(text.most, { stage: text.stages[most.stage] })}</p>}
            <BarList total={total} bars={stops.map((stop) => ({ key: stop.stage, label: text.stages[stop.stage], people: stop.people }))} />
          </>
        )}
      </div>
    </AdminCard>
  );
}
