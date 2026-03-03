-- ==========================================
-- Row Level Security Policies
-- ==========================================

-- Profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Todos
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own todos" ON todos
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own todos" ON todos
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own todos" ON todos
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own todos" ON todos
  FOR DELETE USING (auth.uid() = user_id);

-- Reminders
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own reminders" ON reminders
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own reminders" ON reminders
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own reminders" ON reminders
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own reminders" ON reminders
  FOR DELETE USING (auth.uid() = user_id);

-- Goals
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own goals" ON goals
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own goals" ON goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own goals" ON goals
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own goals" ON goals
  FOR DELETE USING (auth.uid() = user_id);

-- Notes Metadata
ALTER TABLE notes_metadata ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own notes" ON notes_metadata
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own notes" ON notes_metadata
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own notes" ON notes_metadata
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own notes" ON notes_metadata
  FOR DELETE USING (auth.uid() = user_id);

-- Tags (shared - any authenticated user)
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read tags" ON tags
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert tags" ON tags
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update tags" ON tags
  FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete tags" ON tags
  FOR DELETE USING (auth.role() = 'authenticated');

-- Taggables
ALTER TABLE taggables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own taggables" ON taggables
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own taggables" ON taggables
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own taggables" ON taggables
  FOR DELETE USING (auth.uid() = user_id);

-- File References
ALTER TABLE file_refs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own file refs" ON file_refs
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own file refs" ON file_refs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own file refs" ON file_refs
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own file refs" ON file_refs
  FOR DELETE USING (auth.uid() = user_id);

-- Dashboard Layouts
ALTER TABLE dashboard_layouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own layouts" ON dashboard_layouts
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own layouts" ON dashboard_layouts
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own layouts" ON dashboard_layouts
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own layouts" ON dashboard_layouts
  FOR DELETE USING (auth.uid() = user_id);

-- Notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own notifications" ON notifications
  FOR DELETE USING (auth.uid() = user_id);

-- Activity Log
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own activity" ON activity_log
  FOR SELECT USING (auth.uid() = user_id);
