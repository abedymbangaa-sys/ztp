-- ============================================================================
-- Fix: restore the /guides/best-time-to-visit-zanzibar page
-- Created: 2026-12-06
-- Applied: 2026-12-06 (post_type changed to 'guide'; guides 9 / blog 7)
--
-- Context (honest record):
--   migration_seo_articles.sql deleted any row with the slug
--   'best-time-to-visit-zanzibar' and re-inserted it as post_type = 'blog'.
--   But a practical GUIDE with that exact slug already existed (it is linked
--   from src/pages/FAQ.jsx as "Read the full guide" and was in the old
--   sitemap). The delete therefore removed that guide:
--     - guides dropped from 9 to 8
--     - /guides/best-time-to-visit-zanzibar started falling back to the
--       homepage (soft 404)
--
-- Fix:
--   Move the (longer, updated) article back to post_type = 'guide' so the
--   original /guides/best-time-to-visit-zanzibar URL and the FAQ link work
--   again. The old guide text itself could not be recovered (it lived only in
--   the database and was replaced during the migration); the page now serves
--   the fuller month-by-month article instead.
--
-- Idempotent: safe to run more than once.
-- ============================================================================

update public.blog_posts
set post_type = 'guide'
where slug = 'best-time-to-visit-zanzibar';

-- Verify: should return 1 row with post_type = guide, status = published
select slug, title, post_type, status, language
from public.blog_posts
where slug = 'best-time-to-visit-zanzibar';

-- Verify totals: guides should be 9, blog should be 7
select post_type, count(*) as n
from public.blog_posts
where status = 'published'
group by post_type
order by post_type;
