-- ============================================================================
-- Homepage hero: lighter images
-- Created: 2026-12-08
--
-- Problem: the homepage hero rotation loaded three Supabase photos on first
-- paint (404 KB + 527 KB + 126 KB = ~1.06 MB). On a slow connection the hero
-- stayed empty for a long time and the portrait photo looked over-zoomed when
-- it rotated in.
--
-- Fix:
--   1. Re-encoded the same three photos at 1400 px max side, JPEG q60
--      (188 KB + 221 KB + 50 KB) and committed them under /public/images.
--   2. Home.jsx now mounts only the first photo on initial load and adds the
--      rotation photos after it has loaded.
--   3. Point settings at the local copies.
--
-- Same photos, same order - only smaller. Reversible: restore the old
-- storage URLs if a different image is ever needed.
-- ============================================================================

begin;

update public.settings
set value = '["/images/hero-zanzibar-1.jpg","/images/hero-zanzibar-2.jpg","/images/hero-zanzibar-3.jpg"]'
where key = 'hero_images';

update public.settings
set value = '/images/hero-zanzibar-1.jpg'
where key = 'hero_image_url';

commit;
