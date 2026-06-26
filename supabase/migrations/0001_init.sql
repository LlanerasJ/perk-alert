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

create policy "reward_chains are publicly readable"
  on reward_chains for select
  using (true);

create policy "chain_locations are publicly readable"
  on chain_locations for select
  using (true);
