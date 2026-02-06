-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
-- Project Policies
-- Allows project owners (users whose ID matches the user_id column) full control
CREATE POLICY "Users can manage their own projects" ON projects FOR ALL USING (auth.uid() = owner_id);
-- Session Policies
-- Allows project owners to manage sessions associated with their projects
-- This assumes a hierarchy: Project (user_id) -> Builds (project_id) -> Sessions (build_id)
-- Note: Ensure 'builds' table policies allow access if RLS is enabled on it, 
-- or that 'builds' is accessible to the authenticated user.
CREATE POLICY "Users can manage sessions of their projects" ON sessions FOR ALL USING (
  build_id IN (
    SELECT b.id
    FROM builds b
      JOIN projects p ON b.project_id = p.id
    WHERE p.user_id = auth.uid()
  )
);
/*
 How to apply these policies in Supabase Console:
 1. Go to the SQL Editor in your Supabase project dashboard.
 2. Paste the contents of this file into the editor.
 3. Click "Run" to execute the statements.
 4. Verify in the Table Editor that "RLS" badge is active for 'projects' and 'sessions' tables.
 */