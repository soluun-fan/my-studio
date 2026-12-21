/**
 * The tables, made on the first connection and left alone after that (every statement may be run again).
 * - `journey_visitors`: one browser (a random id from a cookie) and, once it signed in, its member.
 * - `journey_events`: what people did. `dedupe_key` is unique, so a repeated call can never count twice.
 * - `member_onboarding`: one row per member, never more; with both answers in it they are never asked again.
 * `member_key` is a hash of the Clerk account id. Row level security is on with no policies: on hosts that also serve tables
 * over a public API (Supabase) nobody can read these; this server connects as their owner.
 */
export const SCHEMA_SQL = `
begin;
select pg_advisory_xact_lock(72401);
create table if not exists journey_visitors (
  visitor_id uuid primary key,
  member_key text,
  created_at timestamptz not null default now()
);
create table if not exists journey_events (
  id bigint generated always as identity primary key,
  dedupe_key text not null unique,
  visitor_id uuid not null references journey_visitors (visitor_id) on delete cascade,
  member_key text,
  run_id uuid,
  name text not null,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists journey_events_created_at on journey_events (created_at);
create index if not exists journey_events_run_id on journey_events (run_id);
create table if not exists member_onboarding (
  member_key text primary key,
  role text,
  role_other text,
  source text,
  source_other text,
  created_at timestamptz not null default now()
);
alter table journey_visitors enable row level security;
alter table journey_events enable row level security;
alter table member_onboarding enable row level security;
commit;
`;
