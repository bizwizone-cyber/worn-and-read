-- Self-hosted photographs for people, items, books and brands.
--
-- image_url is a site path (/images/...) for a file in this repository.
-- The JPEG is the fallback. WebP and AVIF sit beside it with the same basename.
-- A null image_url means the page keeps its placeholder drawing.
--
-- licence is a commercial-use free licence: Public domain, CC0, CC BY, or CC BY-SA.
-- NC and ND are not stored. image_credit is the attribution shown on the page.
-- image_source_url is the page where the original file was published.

alter table public.people add column if not exists image_url text;
alter table public.people add column if not exists image_alt text;
alter table public.people add column if not exists image_credit text;
alter table public.people add column if not exists image_licence text;
alter table public.people add column if not exists image_licence_url text;
alter table public.people add column if not exists image_author text;
alter table public.people add column if not exists image_source_url text;

alter table public.items add column if not exists image_url text;
alter table public.items add column if not exists image_alt text;
alter table public.items add column if not exists image_credit text;
alter table public.items add column if not exists image_licence text;
alter table public.items add column if not exists image_licence_url text;
alter table public.items add column if not exists image_author text;
alter table public.items add column if not exists image_source_url text;

alter table public.books add column if not exists image_url text;
alter table public.books add column if not exists image_alt text;
alter table public.books add column if not exists image_credit text;
alter table public.books add column if not exists image_licence text;
alter table public.books add column if not exists image_licence_url text;
alter table public.books add column if not exists image_author text;
alter table public.books add column if not exists image_source_url text;

alter table public.brands add column if not exists image_url text;
alter table public.brands add column if not exists image_alt text;
alter table public.brands add column if not exists image_credit text;
alter table public.brands add column if not exists image_licence text;
alter table public.brands add column if not exists image_licence_url text;
alter table public.brands add column if not exists image_author text;
alter table public.brands add column if not exists image_source_url text;

do $$
declare
  target regclass;
begin
  foreach target in array array[
    'public.people'::regclass,
    'public.items'::regclass,
    'public.books'::regclass,
    'public.brands'::regclass
  ]
  loop
    if not exists (
      select 1 from pg_constraint
      where conname = (target::text || '_hosted_image_check')
        and conrelid = target
    ) then
      execute format(
        $sql$
          alter table %s
            add constraint %I check (
              image_url is null
              or (
                image_url like '/images/%%'
                and image_alt is not null
                and image_credit is not null
                and image_licence is not null
                and image_licence !~* '(NC|ND|all rights)'
                and image_source_url like 'https://%%'
              )
            )
        $sql$,
        target,
        target::text || '_hosted_image_check'
      );
    end if;
  end loop;
end $$;
