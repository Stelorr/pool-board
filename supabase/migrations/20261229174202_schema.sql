-- Milestone 2 schema. Row Level Security is enabled on every table here;
-- the policies live in the next migration, so until they exist nothing is readable.

create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  customer text not null check (length(trim(customer)) > 0),
  address text not null check (length(trim(address)) > 0),
  pool_type text not null check (pool_type in ('gunite', 'fiberglass', 'vinyl_liner', 'above_ground')),
  status text not null default 'planned' check (status in ('planned', 'active', 'on_hold', 'done')),
  permit_approved_on date,
  dig_start_on date,
  created_at timestamptz not null default now(),
  -- dig start is added when the permit is approved, or later
  check (dig_start_on is null or permit_approved_on is not null)
);

create table public.steps (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  position int not null,
  name text not null check (length(trim(name)) > 0),
  done boolean not null default false,
  inspection_required boolean not null default false
);

create index steps_job_id_position_idx on public.steps (job_id, position);

alter table public.members enable row level security;
alter table public.jobs enable row level security;
alter table public.steps enable row level security;
