import { JOURNEY } from "@/lib/journey/journeySettings";
import type { JourneyReport, JourneyTotals, StopStage, StoppedPerson } from "@/types/analytics";
import type { Database } from "@/types/activity";
import { FUNNEL_STEPS } from "./funnelSteps";
import { PEOPLE_SQL } from "./peopleSql";
import { STOP_STAGES } from "./stopStages";

/** How many of the latest people who left the table lists. */
const RECENT_PEOPLE = 50;

type Counts = JourneyTotals & { f2: number; f3: number; f4: number; f5: number; f6: number };

/** The studio opens a returning member on the print step, where no 3D is drawn: a pattern counts as past the 3D step (f5). */
const COUNTS_SQL = `${PEOPLE_SQL}
select count(*)::int as visitors,
  count(*) filter (where uploaded)::int as uploaded,
  count(*) filter (where started)::int as started,
  count(*) filter (where imaged)::int as imaged,
  count(*) filter (where patterned)::int as patterned,
  count(*) filter (where uploaded and not patterned and not is_active)::int as abandoned,
  count(*) filter (where signed_in)::int as f2,
  count(*) filter (where signed_in and uploaded)::int as f3,
  count(*) filter (where signed_in and started)::int as f4,
  count(*) filter (where signed_in and (imaged or patterned))::int as f5,
  count(*) filter (where signed_in and patterned)::int as f6
from people`;

const STOPS_SQL = `${PEOPLE_SQL}
select stage, count(*)::int as people from people where stage <> 'done' and not is_active group by stage`;

const RECENT_SQL = `${PEOPLE_SQL}
select left(md5(person), 8) as "code", signed_in as "isMember", stage, uploaded as "hasUploaded", started as "hasStarted",
  case when stage = 'failed' then failure end as "failure", first_at as "firstAt", last_at as "lastAt"
from people where stage <> 'done' and not is_active order by last_at desc limit ${RECENT_PEOPLE}`;

/** What people did since `from` (null: ever): totals, the funnel, where they stopped and the latest who left. */
export async function journeyReport(database: Database, from: Date | null, now: number): Promise<JourneyReport> {
  const params = [from, new Date(now - JOURNEY.leftAfterMs)];
  const [[counts], stops, recent] = await Promise.all([
    database.query<Counts>(COUNTS_SQL, params),
    database.query<{ stage: StopStage; people: number }>(STOPS_SQL, params),
    database.query<StoppedPerson>(RECENT_SQL, params),
  ]);
  const { visitors, uploaded, started, imaged, patterned, abandoned, f2, f3, f4, f5, f6 } = counts;
  const passed = [visitors, f2, f3, f4, f5, f6];
  return {
    totals: { visitors, uploaded, started, imaged, patterned, abandoned },
    funnel: FUNNEL_STEPS.map((step, index) => ({ step, people: passed[index] })),
    stops: STOP_STAGES.map((stage) => ({ stage, people: stops.find((row) => row.stage === stage)?.people ?? 0 })),
    recent,
  };
}
