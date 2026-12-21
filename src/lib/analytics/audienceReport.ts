import { MEMBER_ROLES } from "@/lib/onboarding/memberRoles";
import { MEMBER_SOURCES } from "@/lib/onboarding/memberSources";
import type { AudienceReport } from "@/types/analytics";
import type { Database } from "@/types/activity";

type Row = { choice: string | null; people: number };

/** How many written "Other" answers are listed. */
const RECENT_WORDS = 20;

/** Every choice with its count (0 when nobody picked it), most picked first and "Other" always last. */
function ranked<Choice extends string>(choices: readonly Choice[], rows: Row[]): { choice: Choice; people: number }[] {
  const counted = choices.map((choice) => ({ choice, people: rows.find((row) => row.choice === choice)?.people ?? 0 }));
  return counted.sort((a, b) => Number(a.choice === "other") - Number(b.choice === "other") || b.people - a.people);
}

/** Who the members say they are and where they heard of Uran, from answers given since `from` (null: ever). */
export async function audienceReport(database: Database, from: Date | null): Promise<AudienceReport> {
  const since = "($1::timestamptz is null or created_at >= $1::timestamptz)";
  const [roles, sources, words] = await Promise.all([
    database.query<Row>(`select role as choice, count(*)::int as people from member_onboarding where ${since} group by role`, [from]),
    database.query<Row>(`select source as choice, count(*)::int as people from member_onboarding where ${since} group by source`, [from]),
    database.query<{ question: "role" | "source"; text: string }>(
      `select question, text from (
         select 'role' as question, role_other as text, created_at from member_onboarding where role_other is not null
         union all select 'source', source_other, created_at from member_onboarding where source_other is not null
       ) written where ${since} order by created_at desc limit ${RECENT_WORDS}`, [from]),
  ]);
  return {
    answered: roles.reduce((sum, row) => sum + (row.choice ? row.people : 0), 0),
    roles: ranked(MEMBER_ROLES, roles),
    sources: ranked(MEMBER_SOURCES, sources),
    words,
  };
}
