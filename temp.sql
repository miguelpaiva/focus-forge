-- ============================================
-- USERS TABLE (links to Supabase Auth)
-- ============================================
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: users can read/update their own profile
CREATE POLICY "Users can manage own profile" ON users
  FOR ALL USING (auth.uid()::TEXT = id);

-- ============================================
-- INDEXES for better performance
-- ============================================
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_project_id ON todos(project_id);
CREATE INDEX idx_projects_user_id ON projects(user_id);