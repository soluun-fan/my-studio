/**
 * Uran's own tables (Clerk owns the accounts; `app_users` copies who they are so activity can be joined to them). Every
 * row of activity belongs to one member (`user_id`), so a member's data is found, and removed, by that id alone.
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
`;
