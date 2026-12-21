/**
 * One row per person since $1 (null: ever), from recorded events only. A person is a member, or a browser nobody signed in on;
 * what somebody did before signing in counts as theirs. `stage` is the furthest they got ("done": a pattern). `is_active`: still
 * seen after $2, so not counted as having left. A later step implies the earlier ones of the same photo (a run past midnight).
 */
export const PEOPLE_SQL = `
with person_events as (
  select coalesce(e.member_key, v.member_key, e.visitor_id::text) as person, e.member_key, e.name, e.detail, e.created_at
  from journey_events e join journey_visitors v on v.visitor_id = e.visitor_id
  where $1::timestamptz is null or e.created_at >= $1::timestamptz
), steps as (
  select person,
    bool_or(member_key is not null) as signed_in,
    bool_or(name not in ('visit', 'signed_in')) as uploaded,
    bool_or(name not in ('visit', 'signed_in', 'image_uploaded') and detail is distinct from 'sign_in') as started,
    bool_or(name in ('photo_read', 'image_generated', 'pattern_generated') or detail = 'drape') as was_read,
    bool_or(name = 'image_generated') as imaged,
    bool_or(name = 'pattern_generated') as patterned,
    bool_or(detail = 'drape') as drape_failed,
    bool_or(detail = 'sign_in') as was_sent_to_sign_in,
    (array_agg(detail order by created_at desc) filter (where name = 'generation_failed' and detail <> 'sign_in'))[1] as failure,
    min(created_at) as first_at, max(created_at) as last_at
  from person_events group by person
), people as (
  select *, last_at > $2::timestamptz as is_active,
    case
      when patterned then 'done'
      when imaged then 'image'
      when drape_failed then 'failed'
      when was_read and signed_in then 'read'
      when was_read then 'sign_in_wall'
      when failure is not null then 'failed'
      when started then 'generating'
      when was_sent_to_sign_in and not signed_in then 'sign_in_wall'
      when uploaded then 'upload'
      when signed_in then 'signed_in'
      else 'visit'
    end as stage
  from steps
)`;
