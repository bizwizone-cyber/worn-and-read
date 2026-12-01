-- Ambassadorships, meals and journeys.
-- A public ambassador, partner, or face-of role. Not a private shopping habit.
-- Meals are restaurants, dishes, or products a person eats or recommends.
-- Journeys are places, hotels, or destinations they visit.
-- Apply this before merging the editorial redesign. Until then the site
-- treats a missing table as an empty section.

create table if not exists public.ambassadorships (
  id bigint generated always as identity primary key,
  slug text not null unique,
  person_id bigint not null references public.people (id) on delete cascade,
  brand_id bigint not null references public.brands (id),
  title text not null,
  summary text not null,
  start_year integer,
  end_year integer,
  media_source_id bigint references public.media_sources (id) on delete set null,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint ambassadorships_years_check check (
    (start_year is null or start_year between 1900 and 2100)
    and (end_year is null or end_year between 1900 and 2100)
    and (start_year is null or end_year is null or end_year >= start_year)
  )
);

create table if not exists public.meals (
  id bigint generated always as identity primary key,
  slug text not null unique,
  person_id bigint not null references public.people (id) on delete cascade,
  name text not null,
  kind text not null,
  place text,
  summary text not null,
  media_source_id bigint references public.media_sources (id) on delete set null,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint meals_kind_check check (kind in ('restaurant', 'dish', 'product'))
);

create table if not exists public.journeys (
  id bigint generated always as identity primary key,
  slug text not null unique,
  person_id bigint not null references public.people (id) on delete cascade,
  name text not null,
  kind text not null,
  place text,
  summary text not null,
  media_source_id bigint references public.media_sources (id) on delete set null,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint journeys_kind_check check (kind in ('place', 'hotel', 'destination'))
);

create index if not exists ambassadorships_person_id_idx on public.ambassadorships (person_id);
create index if not exists ambassadorships_brand_id_idx on public.ambassadorships (brand_id);
create index if not exists meals_person_id_idx on public.meals (person_id);
create index if not exists journeys_person_id_idx on public.journeys (person_id);

alter table public.ambassadorships enable row level security;
alter table public.meals enable row level security;
alter table public.journeys enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'ambassadorships' and policyname = 'public_read'
  ) then
    create policy public_read on public.ambassadorships for select to anon, authenticated using (true);
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'meals' and policyname = 'public_read'
  ) then
    create policy public_read on public.meals for select to anon, authenticated using (true);
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'journeys' and policyname = 'public_read'
  ) then
    create policy public_read on public.journeys for select to anon, authenticated using (true);
  end if;
end $$;

revoke insert, update, delete, truncate, references, trigger
  on public.ambassadorships, public.meals, public.journeys
  from anon, authenticated;
grant select on public.ambassadorships, public.meals, public.journeys to anon, authenticated;
