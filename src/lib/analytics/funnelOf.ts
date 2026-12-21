import type { Database, FunnelRow, FunnelStage } from "@/types/activity";

/**
 * Journey order. In Uran the 3D garment is drawn from a pattern the server has just cut and sewn, so a successful generation
 * comes before the 3D preview is shown.
 */
const STAGES: { stage: FunnelStage; members: string }[] = [
  { stage: "registration", members: "select id as user_id from app_users" },
  { stage: "login", members: "select user_id from events where kind = 'login'" },
  { stage: "photo_upload", members: "select user_id from events where kind = 'photo_upload'" },
  { stage: "measurements_submit", members: "select user_id from events where kind = 'measurements_submit'" },
  { stage: "generation", members: "select user_id from generations" },
  { stage: "generation_success", members: "select user_id from generations where status = 'succeeded'" },
  { stage: "preview_3d", members: "select user_id from events where kind = 'preview_3d'" },
  { stage: "pattern_download", members: "select user_id from events where kind = 'pattern_download'" },
];

/** How many members reached each stage of the journey at least once (each stage counted on its own, from real rows). */
export async function funnelOf(db: Database): Promise<FunnelRow[]> {
  const sql = STAGES.map(({ members }, index) => `(select count(distinct user_id)::int from (${members}) s${index}) as s${index}`).join(", ");
  const [row] = await db.query<Record<string, number>>(`select ${sql}`);
  return STAGES.map(({ stage }, index) => ({ stage, users: row[`s${index}`] }));
}
