-- Naqaab website: form storage. Paste into Supabase → SQL Editor → Run.
-- Column names must match the rows built in src/lib/waitlist.ts and src/lib/registrations.ts.

create table if not exists waitlist (
  email       text primary key,
  name        text not null,
  phone       text,
  college     text,
  year        text,
  crafts      text[] not null default '{}',
  heard_from  text,
  consent     boolean not null default false,
  updated_at  timestamptz not null default now()
);

create table if not exists registrations (
  event       text not null,
  email       text not null,
  name        text not null,
  phone       text not null,
  college     text not null,
  year        text,
  team_name   text,
  team_size   int,
  answers     jsonb not null default '{}',
  code        text not null,
  updated_at  timestamptz not null default now(),
  primary key (event, email)
);

-- Only the website's server (service role key) may read or write. No public policies.
alter table waitlist enable row level security;
alter table registrations enable row level security;
