-- Naqaab website database. Paste into Supabase → SQL Editor → Run. Safe to run again.
-- Column names must match src/lib/{waitlist,registrations,members}.ts and scripts/members.mjs.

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

-- Only the website's server (secret key) may read or write. No public policies.
alter table waitlist enable row level security;
alter table registrations enable row level security;

-- ── Members ──────────────────────────────────────────────────────────────────────────────
-- Filled by `npm run members -- import <spreadsheet>`. Each fact is stored once.
-- Phone numbers, registration numbers, gender and college are left out on purpose.

create table if not exists members (
  id      text primary key check (id ~ '^NQ[0-9]{4}$'),
  name    text not null,
  email   text unique check (email = lower(email)),   -- used to sign in; null = cannot sign in
  active  boolean not null default true
);

-- What someone was in one academic year. A new year adds a row and keeps the old one.
create table if not exists member_terms (
  member_id      text not null references members (id) on delete cascade,
  academic_year  text not null check (academic_year ~ '^[0-9]{4}-[0-9]{2}$'),
  committee      text not null check (committee in ('Board', 'Mancom', 'Workcom')),
  position       text,                                -- e.g. President
  primary key (member_id, academic_year)
);

-- Departments someone heads that year. Some people head two.
create table if not exists member_departments (
  member_id      text not null,
  academic_year  text not null,
  department     text not null,
  primary key (member_id, academic_year, department),
  foreign key (member_id, academic_year) references member_terms (member_id, academic_year) on delete cascade
);

create table if not exists member_skills (
  member_id  text not null references members (id) on delete cascade,
  skill      text not null,
  primary key (member_id, skill)
);

-- Kept apart from members so reading a name never touches a password.
create table if not exists member_accounts (
  member_id        text primary key references members (id) on delete cascade,
  password_hash    text not null,
  must_change      boolean not null default true,     -- true until the temporary password is replaced
  failed_attempts  int not null default 0,
  locked_until     timestamptz
);

alter table members enable row level security;
alter table member_terms enable row level security;
alter table member_departments enable row level security;
alter table member_skills enable row level security;
alter table member_accounts enable row level security;

-- Only the website's server, using the secret key, can reach any of these tables.
revoke all on waitlist, registrations, members, member_terms, member_departments, member_skills, member_accounts from anon, authenticated;
grant select, insert, update, delete on waitlist, registrations, members, member_terms, member_departments, member_skills, member_accounts to service_role;
