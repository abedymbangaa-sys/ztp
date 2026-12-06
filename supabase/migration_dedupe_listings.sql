-- ============================================================================
-- De-duplicate approved listings
-- Created: 2026-12-06
-- Applied: 2026-12-06 via Supabase SQL Editor (result: 75 approved, 6 rejected)
--
-- Strategy: hide duplicates by setting status = 'rejected' (REVERSIBLE).
-- The public pages and the build-time prerender only read status = 'approved',
-- so a rejected row immediately disappears from /caves, /lodges, /nature,
-- /tours, /attractions, the listing detail pages, and sitemap.xml - without
-- deleting any data or breaking reviews/claims foreign keys.
-- Set status back to 'approved' to undo.
--
-- BEFORE RUNNING:
--   1. Open Supabase > Database > Backups, or export the `listings` table.
--   2. Run the PREVIEW query (section 1) and confirm it returns 5 rows.
--   3. Then run section 2 and section 3.
-- ============================================================================


-- ---------------------------------------------------------------------------
-- 1) PREVIEW - the rows this script will hide
-- ---------------------------------------------------------------------------
select id, title, category_key, location, status, created_at
from public.listings
where id in (
  'b47ac152-97a0-49a8-b76d-4d21b707fc6b', -- Kuza Cave        (older, vague "South Coast")
  '44e67a28-5b7f-4c3c-b14b-8c73c33c7845', -- Maalum Cave      (older, vague "Southeast")
  '073f31ff-22fc-4b88-b709-5957d8dd9584', -- Mangapwani Cave  (older location text)
  'e00142fe-5bff-43e0-a333-459007a85868', -- Jabali Bungalows "Logde" (typo)
  'b762b575-3ee7-46aa-8317-25c8470fda57', -- Chumbe Island (older tours copy, shorter description)
  'd957958e-65f3-410f-9d98-26a1bd9f5b53'  -- Mnemba Atoll (older attractions copy, shorter description)
)
order by title;


-- ---------------------------------------------------------------------------
-- 2) HIDE the duplicates (keeps the newer / better-spelled / richer row)
-- ---------------------------------------------------------------------------
begin;

-- Kuza Cave: keep 48fd097e-41d9-43bb-888a-a0d89b614302 ("North Jambiani")
update public.listings
set status = 'rejected'
where id = 'b47ac152-97a0-49a8-b76d-4d21b707fc6b';

-- Maalum Cave: keep 5e455cc9-9a29-4663-af07-a7fbaf642539 ("Paje")
update public.listings
set status = 'rejected'
where id = '44e67a28-5b7f-4c3c-b14b-8c73c33c7845';

-- Mangapwani Coral Cave: keep 5d69924b-49e6-4f8c-be91-376870a8f05c ("20km north of Stone Town")
update public.listings
set status = 'rejected'
where id = '073f31ff-22fc-4b88-b709-5957d8dd9584';

-- Jabali Bungalows: keep 3c0c0c90-46ab-4111-a440-820dae39f3fa (correct spelling + review)
update public.listings
set status = 'rejected'
where id = 'e00142fe-5bff-43e0-a333-459007a85868';

-- Chumbe Island Coral Park: keep a3c92588-275e-4b5e-a107-4cbc5dac7b14 (nature, newer + longer description)
update public.listings
set status = 'rejected'
where id = 'b762b575-3ee7-46aa-8317-25c8470fda57';

-- Mnemba Atoll Marine Reserve: keep 67b05c08-6acc-46c5-8c73-070f15d81388 (nature, newer + longer description)
update public.listings
set status = 'rejected'
where id = 'd957958e-65f3-410f-9d98-26a1bd9f5b53';

commit;


-- ---------------------------------------------------------------------------
-- 3) VERIFY - each name should now appear exactly once among approved rows
-- ---------------------------------------------------------------------------
select title, category_key, count(*) as approved_rows
from public.listings
where status = 'approved'
  and title in (
    'Kuza Cave', 'Maalum Cave', 'Mangapwani Coral Cave',
    'Jabali Bungalows Lodge', 'Chumbe Island Coral Park',
    'Mnemba Atoll Marine Reserve'
  )
group by title, category_key
order by title;


-- ---------------------------------------------------------------------------
-- 4) OPTIONAL - hard delete instead of hiding (DESTRUCTIVE, not reversible).
-- Only use this if you are sure you do not need the rows or their history.
-- ---------------------------------------------------------------------------
-- delete from public.listings
-- where id in (
--   'b47ac152-97a0-49a8-b76d-4d21b707fc6b',
--   '44e67a28-5b7f-4c3c-b14b-8c73c33c7845',
--   '073f31ff-22fc-4b88-b709-5957d8dd9584',
--   'e00142fe-5bff-43e0-a333-459007a85868',
--   'b762b575-3ee7-46aa-8317-25c8470fda57',
--   'd957958e-65f3-410f-9d98-26a1bd9f5b53'
-- );
