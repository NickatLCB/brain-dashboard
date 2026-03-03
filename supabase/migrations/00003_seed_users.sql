-- ==========================================
-- Seed Users: Nick and Dianna
-- ==========================================
-- NOTE: This file documents the user setup.
-- Actual user creation must be done via Supabase Auth API
-- or the Supabase dashboard after deployment.
--
-- Run these commands via the Supabase CLI or dashboard:
--
-- User 1 - Nick:
--   Email: <nick's email>
--   Password: <set a secure password>
--   Metadata: { "display_name": "Nick", "brain_directory": "nick" }
--
-- User 2 - Dianna:
--   Email: <dianna's email>
--   Password: <set a secure password>
--   Metadata: { "display_name": "Dianna", "brain_directory": "dianna" }
--
-- After users are created, update their profiles:
--
-- UPDATE profiles SET telegram_chat_id = '<nick_telegram_id>' WHERE brain_directory = 'nick';
-- UPDATE profiles SET telegram_chat_id = '<dianna_telegram_id>' WHERE brain_directory = 'dianna';
--
-- Create default dashboard layouts for each user:
-- INSERT INTO dashboard_layouts (user_id, name, is_active, layout)
-- SELECT id, 'Default', true, '[]'::jsonb FROM profiles WHERE brain_directory IN ('nick', 'dianna');

-- Insert some default tags
INSERT INTO tags (name, color) VALUES
  ('important', '#ef4444'),
  ('urgent', '#f97316'),
  ('learning', '#3b82f6'),
  ('health', '#22c55e'),
  ('finance', '#eab308'),
  ('home', '#8b5cf6'),
  ('work', '#06b6d4'),
  ('personal', '#ec4899')
ON CONFLICT (name) DO NOTHING;
