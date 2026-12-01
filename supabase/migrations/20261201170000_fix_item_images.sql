-- Reconcile the earlier item-image columns with the hosted-image columns.
--
-- The live database has an older set of columns on public.items:
--   image_path, image_source, image_attribution, image_creator
-- plus image_licence, image_licence_url and image_source_url, which the
-- current site also uses. items_image_empty_check requires image_source
-- whenever any of those columns is set. The site never reads image_path,
-- image_source, image_attribution or image_creator. It reads image_url,
-- image_alt, image_credit, image_licence, image_licence_url, image_author
-- and image_source_url. The seed therefore sets image_licence without
-- setting image_source, and the Rolex row was rejected.
--
-- This drops the unused legacy columns and their checks. A database created
-- from the repo migrations does not have them, so every drop is conditional.
-- The Rolex update touches zero rows when the item has not been seeded yet.
-- supabase/seed.sql inserts that row afterwards.

alter table public.items drop constraint if exists items_image_empty_check;
alter table public.items drop constraint if exists items_image_source_check;
alter table public.items drop constraint if exists items_image_path_shape_check;

alter table public.items drop column if exists image_path;
alter table public.items drop column if exists image_source;
alter table public.items drop column if exists image_attribution;
alter table public.items drop column if exists image_creator;

alter table public.items add column if not exists image_url text;
alter table public.items add column if not exists image_alt text;
alter table public.items add column if not exists image_credit text;
alter table public.items add column if not exists image_licence text;
alter table public.items add column if not exists image_licence_url text;
alter table public.items add column if not exists image_author text;
alter table public.items add column if not exists image_source_url text;

update public.items
set
  image_url = '/images/items/rolex-submariner-6538.jpg',
  image_alt = 'Rolex Submariner reference 6538, with a gilt dial, a large crown and a brown leather strap',
  image_credit = 'Padded onto a plain background from a photograph by EMore98. The adapted photograph stays under CC BY-SA 4.0.',
  image_licence = 'CC BY-SA 4.0',
  image_licence_url = 'https://creativecommons.org/licenses/by-sa/4.0',
  image_author = 'EMore98',
  image_source_url = 'https://commons.wikimedia.org/wiki/File:Rolex_Submariner_ref._6538_detto_"Coroncione"_per_via_della_corona_di_carica_di_dimensioni_maggiorate,_risalente_alla_fine_degli_anni_Cinquanta..jpg'
where slug = 'rolex-submariner-6538';
