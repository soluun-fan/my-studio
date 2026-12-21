import type { Database } from "@/types/activity";
import type { JourneyEvent, JourneyEventName, JourneyPerson } from "@/types/journey";
import { dedupeKeyOf } from "./dedupeKeyOf";

/** A result only counts for a photo this same browser had read: nobody can report a garment that was never made. */
const NEEDS_READ_PHOTO: JourneyEventName[] = ["image_generated", "pattern_generated"];

/** Writes one event; a repeat of it is ignored. The browser is tied to the first member who signs in on it. */
export async function saveJourneyEvent(database: Database, person: JourneyPerson, event: JourneyEvent, at = new Date()): Promise<void> {
  const { visitorId, memberKey } = person;
  await database.query(
    `insert into journey_visitors (visitor_id, member_key, created_at) values ($1, $2, $3)
     on conflict (visitor_id) do update set member_key = excluded.member_key
     where journey_visitors.member_key is null and excluded.member_key is not null`,
    [visitorId, memberKey, at],
  );
  await database.query(
    `insert into journey_events (dedupe_key, visitor_id, member_key, run_id, name, detail, created_at)
     select $1::text, $2::uuid, $3::text, $4::uuid, $5::text, $6::text, $7::timestamptz
     where not $8::boolean or exists (select 1 from journey_events where run_id = $4::uuid and visitor_id = $2::uuid and name = 'photo_read')
     on conflict (dedupe_key) do nothing`,
    [dedupeKeyOf(event, person, at.getTime()), visitorId, memberKey, event.runId ?? null, event.name, event.detail ?? null, at,
      NEEDS_READ_PHOTO.includes(event.name)],
  );
}
