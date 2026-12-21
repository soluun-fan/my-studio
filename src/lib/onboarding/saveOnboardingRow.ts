import type { z } from "zod";
import type { Database } from "@/types/activity";
import type { onboardingSchema } from "./onboardingSchema";

/**
 * Keeps a member's first complete answer, in one row per member: a second one changes nothing, and a row left empty (when the
 * questions could still be skipped) is filled in. Free words are kept only for "Other".
 */
export async function saveOnboardingRow(database: Database, memberKey: string, answer: z.infer<typeof onboardingSchema>): Promise<void> {
  const { role, roleOther, source, sourceOther } = answer;
  await database.query(
    `insert into member_onboarding (member_key, role, role_other, source, source_other) values ($1, $2, $3, $4, $5)
     on conflict (member_key) do update set role = excluded.role, role_other = excluded.role_other, source = excluded.source,
       source_other = excluded.source_other, created_at = excluded.created_at
     where member_onboarding.role is null or member_onboarding.source is null`,
    [memberKey, role, (role === "other" && roleOther) || null, source, (source === "other" && sourceOther) || null],
  );
}
