-- Optional Supabase Seed / Sync Script
-- Review before running in Supabase Dashboard -> SQL Editor.
-- This updates the 'main' portfolio_data row ONLY if you want your live CMS
-- to match the updated CV-verified data in data/portfolio.js.
-- Alternatively, you can delete the 'main' row so the app uses data/portfolio.js
-- until you save new edits from /admin.

-- Option A: Clear stale 'main' row so code defaults (data/portfolio.js) take effect:
-- DELETE FROM public.portfolio_data WHERE id = 'main';

-- Option B: Check current row before modifying:
SELECT id, updated_at, jsonb_object_keys(data) AS top_keys
FROM public.portfolio_data
WHERE id = 'main';
