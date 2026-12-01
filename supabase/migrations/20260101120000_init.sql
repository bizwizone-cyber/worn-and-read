-- Worn & Read catalogue.
-- Public read model for Postgres / Supabase. Writes stay with the table owner
-- and the service role. Row Level Security is enabled, not forced, so this
-- migration and a SQL seed can still insert. Anon and authenticated roles
-- receive select only.
--
-- Identifiers are lowercase. Primary keys are bigint identity. Money is an
-- integer of minor units (pence for GBP) plus an ISO currency code.
-- Region and network are open text so a new market does not need a new check
-- constraint. Occasion types are a lookup table so a new occasion is a row.

create extension if not exists pg_trgm;

-- Present on Supabase already. Created here so a plain Postgres can apply the grants.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
end
$$;

create table public.occasion_types (
  slug text primary key,
  label text not null,
  sort_order integer not null,
  constraint occasion_types_slug_check check (char_length(slug) between 2 and 40)
);

create table public.categories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  blurb text not null,
  sort_order integer not null,
  created_at timestamptz not null default now()
);

create table public.brands (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  blurb text not null,
  country text not null,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.people (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  sort_name text not null,
  role text not null,
  bio text not null,
  birth_year integer,
  death_year integer,
  nationality text not null,
  featured boolean not null default false,
  verified boolean not null default false,
  portrait_hue integer not null default 20,
  created_at timestamptz not null default now(),
  constraint people_role_check check (char_length(role) between 2 and 40),
  constraint people_years_check check (
    (birth_year is null or birth_year between 1800 and 2100)
    and (death_year is null or death_year between 1800 and 2100)
  )
);

create table public.retailers (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  website text not null,
  region text not null,
  default_network text not null,
  blurb text not null,
  created_at timestamptz not null default now(),
  constraint retailers_region_check check (char_length(region) between 2 and 8),
  constraint retailers_network_check check (char_length(default_network) between 2 and 32)
);

create table public.media_sources (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  url text not null,
  kind text not null,
  created_at timestamptz not null default now()
);

create table public.items (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  brand_id bigint references public.brands (id) on delete set null,
  category_id bigint not null references public.categories (id),
  summary text not null,
  description text not null,
  retail_status text not null,
  featured boolean not null default false,
  verified boolean not null default false,
  hue integer not null default 20,
  created_at timestamptz not null default now(),
  constraint items_retail_status_check check (
    retail_status in ('retailed', 'similar-only', 'archive')
  )
);

create table public.books (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  author text not null,
  published_year integer,
  summary text not null,
  featured boolean not null default false,
  verified boolean not null default false,
  hue integer not null default 20,
  created_at timestamptz not null default now()
);

create table public.appearances (
  id bigint generated always as identity primary key,
  slug text not null unique,
  person_id bigint not null references public.people (id) on delete cascade,
  item_id bigint not null references public.items (id) on delete cascade,
  occasion_type text not null references public.occasion_types (slug),
  title text not null,
  context text not null,
  occurred_on date,
  date_precision text not null,
  place text,
  media_source_id bigint references public.media_sources (id) on delete set null,
  source_note text,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint appearances_precision_check check (
    date_precision in ('day', 'month', 'year', 'unknown')
  )
);

create table public.affiliate_links (
  id bigint generated always as identity primary key,
  item_id bigint references public.items (id) on delete cascade,
  book_id bigint references public.books (id) on delete cascade,
  retailer_id bigint not null references public.retailers (id),
  region text not null,
  network text not null,
  destination_url text not null,
  external_id text,
  merchant_id text,
  price_minor integer,
  currency text not null,
  price_kind text not null,
  price_verified boolean not null default false,
  link_kind text not null,
  label text not null,
  verified boolean not null default false,
  link_key text not null unique,
  created_at timestamptz not null default now(),
  constraint affiliate_links_one_target check (
    (item_id is not null and book_id is null)
    or (item_id is null and book_id is not null)
  ),
  constraint affiliate_links_price_check check (price_minor is null or price_minor >= 0),
  constraint affiliate_links_currency_check check (char_length(currency) = 3),
  constraint affiliate_links_kind_check check (link_kind in ('exact', 'similar', 'search')),
  constraint affiliate_links_region_check check (char_length(region) between 2 and 8),
  constraint affiliate_links_network_check check (char_length(network) between 2 and 32)
);

create table public.book_recommendations (
  id bigint generated always as identity primary key,
  book_id bigint not null references public.books (id) on delete cascade,
  person_id bigint not null references public.people (id) on delete cascade,
  context text not null,
  quote text,
  recommended_on date,
  date_precision text not null,
  media_source_id bigint references public.media_sources (id) on delete set null,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint book_recommendations_pair unique (book_id, person_id),
  constraint book_recommendations_precision_check check (
    date_precision in ('day', 'month', 'year', 'unknown')
  )
);

create table public.person_relations (
  id bigint generated always as identity primary key,
  person_a_id bigint not null references public.people (id) on delete cascade,
  person_b_id bigint not null references public.people (id) on delete cascade,
  reason text not null,
  relation_key text not null unique,
  created_at timestamptz not null default now(),
  constraint person_relations_distinct check (person_a_id <> person_b_id)
);

create unique index person_relations_pair_idx
  on public.person_relations (least(person_a_id, person_b_id), greatest(person_a_id, person_b_id));

create index items_brand_id_idx on public.items (brand_id);
create index items_category_id_idx on public.items (category_id);
create index appearances_person_id_idx on public.appearances (person_id);
create index appearances_item_id_idx on public.appearances (item_id);
create index appearances_media_source_id_idx on public.appearances (media_source_id);
create index appearances_occasion_idx on public.appearances (occasion_type, occurred_on);
create index affiliate_links_item_id_idx on public.affiliate_links (item_id);
create index affiliate_links_book_id_idx on public.affiliate_links (book_id);
create index affiliate_links_retailer_id_idx on public.affiliate_links (retailer_id);
create index affiliate_links_region_network_idx on public.affiliate_links (region, network);
create index book_recommendations_person_id_idx on public.book_recommendations (person_id);
create index book_recommendations_media_source_id_idx on public.book_recommendations (media_source_id);
create index person_relations_person_b_id_idx on public.person_relations (person_b_id);

create index people_name_trgm_idx on public.people using gin (name gin_trgm_ops);
create index items_name_trgm_idx on public.items using gin (name gin_trgm_ops);
create index books_title_trgm_idx on public.books using gin (title gin_trgm_ops);
create index brands_name_trgm_idx on public.brands using gin (name gin_trgm_ops);

comment on table public.affiliate_links is
  'Destination URLs are stored without network tags. The app affiliate helper adds Amazon, Awin, Rakuten or Skimlinks parameters.';
comment on column public.affiliate_links.price_minor is
  'Amount in minor currency units. 999 with currency GBP is £9.99.';

alter table public.occasion_types enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.people enable row level security;
alter table public.retailers enable row level security;
alter table public.media_sources enable row level security;
alter table public.items enable row level security;
alter table public.books enable row level security;
alter table public.appearances enable row level security;
alter table public.affiliate_links enable row level security;
alter table public.book_recommendations enable row level security;
alter table public.person_relations enable row level security;

create policy public_read on public.occasion_types for select to anon, authenticated using (true);
create policy public_read on public.categories for select to anon, authenticated using (true);
create policy public_read on public.brands for select to anon, authenticated using (true);
create policy public_read on public.people for select to anon, authenticated using (true);
create policy public_read on public.retailers for select to anon, authenticated using (true);
create policy public_read on public.media_sources for select to anon, authenticated using (true);
create policy public_read on public.items for select to anon, authenticated using (true);
create policy public_read on public.books for select to anon, authenticated using (true);
create policy public_read on public.appearances for select to anon, authenticated using (true);
create policy public_read on public.affiliate_links for select to anon, authenticated using (true);
create policy public_read on public.book_recommendations for select to anon, authenticated using (true);
create policy public_read on public.person_relations for select to anon, authenticated using (true);

-- Read-only for the public API roles. No insert, update, or delete grant, and no
-- write policy, so anon cannot mutate the catalogue even if a grant is inherited.
revoke all on all tables in schema public from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
