-- Product photographs on catalogue items.
--
-- image_source = commons
--   A file this site hosts under /images/. The photograph is free for commercial
--   use: public domain, CC0, CC BY, or CC BY-SA. Not NC, not ND. Attribution is
--   stored beside the path.
-- image_source = affiliate_feed
--   An https image URL from an Awin or Rakuten product feed. Those feeds licence
--   the picture to affiliates. Nothing uses this value until a feed is connected.
--
-- A row with no photograph leaves every image column null.

alter table public.items add column if not exists image_path text;
alter table public.items add column if not exists image_source text;
alter table public.items add column if not exists image_licence text;
alter table public.items add column if not exists image_licence_url text;
alter table public.items add column if not exists image_attribution text;
alter table public.items add column if not exists image_source_url text;
alter table public.items add column if not exists image_creator text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'items_image_source_check'
      and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_image_source_check check (
        image_source is null
        or (
          image_source in ('commons', 'affiliate_feed')
          and image_path is not null
          and char_length(image_path) > 1
          and image_licence is not null
          and char_length(image_licence) > 1
          and image_source_url is not null
          and image_attribution is not null
          and char_length(image_attribution) > 0
        )
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'items_image_empty_check'
      and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_image_empty_check check (
        image_source is not null
        or (
          image_path is null
          and image_licence is null
          and image_licence_url is null
          and image_attribution is null
          and image_source_url is null
          and image_creator is null
        )
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'items_image_path_shape_check'
      and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_image_path_shape_check check (
        image_source is null
        or (image_source = 'commons' and image_path like '/images/%')
        or (image_source = 'affiliate_feed' and image_path like 'https://%')
      );
  end if;
end $$;
