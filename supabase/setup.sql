-- PerkAlert Supabase setup — paste this whole file into the Supabase SQL Editor
-- (Dashboard → SQL Editor → New query) and click Run. It is safe to run more
-- than once. Combines schema (0001_init.sql) + seed data (seed.sql).

-- ---------- Schema ----------
create table if not exists reward_chains (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  logo_url text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists chain_locations (
  id uuid primary key default gen_random_uuid(),
  chain_id uuid not null references reward_chains(id) on delete cascade,
  place_id text not null unique,
  lat double precision not null,
  lng double precision not null,
  address text,
  created_at timestamptz not null default now()
);

create index if not exists chain_locations_chain_id_idx on chain_locations(chain_id);

alter table reward_chains enable row level security;
alter table chain_locations enable row level security;

-- Public read access (the app uses the anon key). Drop-and-recreate so reruns
-- don't error on "policy already exists".
drop policy if exists "reward_chains are publicly readable" on reward_chains;
create policy "reward_chains are publicly readable"
  on reward_chains for select
  using (true);

drop policy if exists "chain_locations are publicly readable" on chain_locations;
create policy "chain_locations are publicly readable"
  on chain_locations for select
  using (true);

-- ---------- Seed ----------
insert into reward_chains (name, notes) values
  ('Starbucks', 'Starbucks Rewards'),
  ('Chipotle', 'Chipotle Rewards'),
  ('Panera Bread', 'MyPanera'),
  ('Dunkin''', 'DD Perks'),
  ('Subway', 'Subway MyWay Rewards'),
  ('Panda Express', 'Panda Rewards'),
  ('Chick-fil-A', 'Chick-fil-A One'),
  ('Taco Bell', 'Taco Bell Rewards'),
  ('Wendy''s', 'Wendy''s Rewards'),
  ('McDonald''s', 'MyMcDonald''s Rewards'),
  ('Burger King', 'Royal Perks'),
  ('Domino''s', 'Domino''s Rewards'),
  ('Papa John''s', 'Papa Rewards'),
  ('Sonic Drive-In', 'SONIC Ordering App Rewards'),
  ('Jersey Mike''s', 'Jersey Mike''s Rewards'),
  ('Five Guys', 'Five Guys Rewards'),
  ('Shake Shack', 'Shack App Rewards'),
  ('Jamba', 'Jamba Rewards'),
  ('Krispy Kreme', 'Krispy Kreme Rewards'),
  ('Baskin-Robbins', 'Baskin-Robbins Rewards')
on conflict (name) do nothing;
