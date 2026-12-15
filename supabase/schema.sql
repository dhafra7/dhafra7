-- Dhafra7: one table holds every record as JSON. Run this once in the
-- Supabase SQL editor (Project > SQL Editor > New query > paste > Run).
create table if not exists public.records (
  id text primary key,          -- "<kind>:<id>", e.g. "team:t1"
  kind text not null,           -- round | challenge | team | judge | result | applicant | shift | roster | feedback | application
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists records_kind_idx on public.records (kind);

-- The app talks to this table from the server with the service role key only,
-- so row level security can stay on with no policies (nothing is exposed to
-- browsers directly).
alter table public.records enable row level security;
