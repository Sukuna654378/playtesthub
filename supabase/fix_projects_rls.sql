-- Allow any authenticated user to READ public projects (for testers)
CREATE POLICY "Anyone can view public projects"
ON projects FOR SELECT
USING (public = true);

-- Allow users to read their own private projects too
CREATE POLICY "Owners can view their own projects"
ON projects FOR SELECT
USING (auth.uid() = owner_id);

-- Allow owners to insert their own projects
CREATE POLICY "Owners can insert projects"
ON projects FOR INSERT
WITH CHECK (auth.uid() = owner_id);

-- Allow owners to update their own projects
CREATE POLICY "Owners can update projects"
ON projects FOR UPDATE
USING (auth.uid() = owner_id);

-- Allow owners to delete their own projects
CREATE POLICY "Owners can delete projects"
ON projects FOR DELETE
USING (auth.uid() = owner_id);

-- IMPORTANT: If you already have a broad "FOR ALL" policy, drop it first:
-- DROP POLICY IF EXISTS "Users can manage their own projects" ON projects;
-- Then re-run the above policies.

-- Also allow authenticated users to read the users table (needed for dev email joins in tester view)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read all profiles"
ON users FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid() = id);
