import { createHash } from "node:crypto";

/** Clerk's user ids; anything else in a pair stops the move before a row changes. */
const CLERK_USER_ID = /^user_[A-Za-z0-9]+$/;

/** The same one-way key as `src/lib/journey/memberKeyOf.ts` (a test keeps the two equal). */
function memberKeyOf(userId) {
  return createHash("sha256").update(userId).digest("hex").slice(0, 32);
}

/** Throws unless every pair is two distinct Clerk ids and no id is moved twice or both moved and kept. */
function checkPairs(pairs) {
  const froms = new Set();
  const tos = new Set();
  for (const { from, to } of pairs) {
    if (!CLERK_USER_ID.test(from) || !CLERK_USER_ID.test(to)) throw new Error(`Not a Clerk user id: ${from} → ${to}`);
    if (from === to) throw new Error(`Id moved onto itself: ${from}`);
    if (froms.has(from) || tos.has(to)) throw new Error(`Id appears twice: ${from} → ${to}`);
    froms.add(from);
    tos.add(to);
  }
  for (const id of froms) if (tos.has(id)) throw new Error(`Id is both moved and a destination: ${id}`);
}

const MOVE_USER = `
insert into app_users (id, email, name, created_at, last_active_at, synced_at)
select $2, email, name, created_at, last_active_at, synced_at from app_users where id = $1
on conflict (id) do update set
  email = coalesce(app_users.email, excluded.email),
  name = coalesce(app_users.name, excluded.name),
  created_at = least(app_users.created_at, excluded.created_at),
  last_active_at = greatest(app_users.last_active_at, excluded.last_active_at)
returning 1`;

// Each answer keeps its "other" text with it; a row already under the new key keeps what it has.
const MOVE_ONBOARDING = `
insert into member_onboarding (member_key, role, role_other, source, source_other, created_at)
select $2, role, role_other, source, source_other, created_at from member_onboarding where member_key = $1
on conflict (member_key) do update set
  role = case when member_onboarding.role is null then excluded.role else member_onboarding.role end,
  role_other = case when member_onboarding.role is null then excluded.role_other else member_onboarding.role_other end,
  source = case when member_onboarding.source is null then excluded.source else member_onboarding.source end,
  source_other = case when member_onboarding.source is null then excluded.source_other else member_onboarding.source_other end,
  created_at = least(member_onboarding.created_at, excluded.created_at)
returning 1`;

/**
 * Moves every row of member `from` (a Clerk development-instance id) to member `to` (the same person's id in the production
 * instance, whose `external_id` is `from`): `app_users`, `generations`, `events`, and the hashed `member_key` in
 * `member_onboarding`, `journey_visitors` and `journey_events`. Safe to run again: rows written under the old id since the
 * last run are merged into the new id's. Run it inside one transaction (the caller commits or rolls back).
 * Returns how many rows moved in each table.
 */
export async function remapMemberIds(db, pairs) {
  checkPairs(pairs);
  const moved = { users: 0, generations: 0, events: 0, onboarding: 0, visitors: 0, journeyEvents: 0 };
  for (const { from, to } of pairs) {
    moved.users += (await db.query(MOVE_USER, [from, to])).length;
    moved.generations += (await db.query(`update generations set user_id = $2 where user_id = $1 returning 1`, [from, to])).length;
    moved.events += (await db.query(`update events set user_id = $2 where user_id = $1 returning 1`, [from, to])).length;
    await db.query(`delete from app_users where id = $1`, [from]);
    const [oldKey, newKey] = [memberKeyOf(from), memberKeyOf(to)];
    moved.onboarding += (await db.query(MOVE_ONBOARDING, [oldKey, newKey])).length;
    await db.query(`delete from member_onboarding where member_key = $1`, [oldKey]);
    moved.visitors += (await db.query(`update journey_visitors set member_key = $2 where member_key = $1 returning 1`, [oldKey, newKey])).length;
    moved.journeyEvents += (await db.query(`update journey_events set member_key = $2 where member_key = $1 returning 1`, [oldKey, newKey])).length;
  }
  return moved;
}
