/**
 * Uran's own tables (Clerk owns the accounts; `app_users` copies who they are so activity can be joined to them). Every
 * row of activity belongs to one member (`user_id`), so a member's data is found, and removed, by that id alone.
 * Visits and photo runs are kept apart, for people who may never sign in: `journey_visitors` is one browser (a random id from
 * a cookie), `journey_events` what it did (`dedupe_key` is unique, so a repeated call never counts twice), and
 * `member_onboarding` one row per member with their two first answers. Their `member_key` is a hash of the account id.
 * `feedback` holds the messages left on the home page, tied to nobody unless they wrote a contact.
 * Row level security is on with no policies, so a host that serves tables over a public API (Supabase) shows them to nobody.
 * Idempotent: applied once per server process.
 */
export const schemaSql = `
create table if not exists app_users (
  id text primary key,
  email text,
  name text,
  created_at timestamptz not null default now(),
  last_active_at timestamptz,
  synced_at timestamptz
);
create index if not exists app_users_created on app_users (created_at);

create table if not exists generations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references app_users (id) on delete cascade,
  garment text not null,
  status text not null check (status in ('started', 'succeeded', 'failed', 'abandoned')),
  error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists generations_user on generations (user_id, started_at desc);
create index if not exists generations_status on generations (status, started_at);

create table if not exists events (
  id bigserial primary key,
  user_id text not null references app_users (id) on delete cascade,
  kind text not null check (kind in ('login', 'photo_upload', 'measurements_submit', 'preview_3d', 'pattern_download')),
  session_id text,
  created_at timestamptz not null default now()
);
create unique index if not exists events_one_login_per_session on events (session_id) where kind = 'login';
create index if not exists events_kind_time on events (kind, created_at);
create index if not exists events_user_time on events (user_id, created_at desc);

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
create table if not exists feedback (
  id bigint generated always as identity primary key,
  message text not null,
  contact text,
  created_at timestamptz not null default now()
);
create index if not exists feedback_created_at on feedback (created_at desc);
alter table feedback enable row level security;
alter table journey_visitors enable row level security;
alter table journey_events enable row level security;
alter table member_onboarding enable row level security;
`;
