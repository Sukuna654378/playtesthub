-- PlayTestHub Unified Database Setup
-- Run this in your Supabase SQL Editor
-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- 2. Drop existing objects to ensure a clean slate (CAUTION: Resets data)
-- DROP TABLE IF EXISTS summaries, feedback, invitations, testers, sessions, builds, projects, users CASCADE;
-- 3. Create Tables
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('developer', 'tester', 'admin')) DEFAULT 'developer',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    public BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS builds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    version TEXT NOT NULL,
    metadata JSONB,
    storage_path TEXT,
    download_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    build_id UUID REFERENCES builds(id) ON DELETE
    SET NULL,
        title TEXT NOT NULL,
        start_time TIMESTAMPTZ,
        end_time TIMESTAMPTZ,
        token TEXT UNIQUE NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    tester_email TEXT NOT NULL,
    rating SMALLINT CHECK (
        rating >= 1
        AND rating <= 5
    ),
    comment TEXT,
    playtime_seconds INTEGER,
    crash_count INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    summary_text TEXT,
    top_bugs JSONB,
    action_items JSONB,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- 4. User Sync Trigger (Auth -> Public)
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$ BEGIN
INSERT INTO public.users (id, email, role)
VALUES (new.id, new.email, 'developer');
RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER
INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
-- 5. Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE builds ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE summaries ENABLE ROW LEVEL SECURITY;
-- 5.1 Users Policies
CREATE POLICY "Users can view their own profile" ON users FOR
SELECT USING (auth.uid() = id);
-- 5.2 Projects Policies
CREATE POLICY "Owners can manage their own projects" ON projects FOR ALL USING (auth.uid() = owner_id);
-- 5.3 Builds Policies
CREATE POLICY "Owners can manage builds of their projects" ON builds FOR ALL USING (
    project_id IN (
        SELECT id
        FROM projects
        WHERE owner_id = auth.uid()
    )
);
-- 5.4 Sessions Policies
CREATE POLICY "Owners can manage sessions of their projects" ON sessions FOR ALL USING (
    project_id IN (
        SELECT id
        FROM projects
        WHERE owner_id = auth.uid()
    )
);
-- 5.5 Feedback Policies
CREATE POLICY "Owners can view feedback for their sessions" ON feedback FOR
SELECT USING (
        session_id IN (
            SELECT s.id
            FROM sessions s
                JOIN projects p ON s.project_id = p.id
            WHERE p.owner_id = auth.uid()
        )
    );
CREATE POLICY "Public can insert feedback with valid session token" ON feedback FOR
INSERT WITH CHECK (
        EXISTS (
            SELECT 1
            FROM sessions
            WHERE id = session_id
        ) -- Refinement: Add token check in app logic
    );
-- 5.6 Summaries Policies
CREATE POLICY "Owners can view summaries for their sessions" ON summaries FOR
SELECT USING (
        session_id IN (
            SELECT s.id
            FROM sessions s
                JOIN projects p ON s.project_id = p.id
            WHERE p.owner_id = auth.uid()
        )
    );
CREATE POLICY "Owners can manage summaries for their sessions" ON summaries FOR ALL USING (
    session_id IN (
        SELECT s.id
        FROM sessions s
            JOIN projects p ON s.project_id = p.id
        WHERE p.owner_id = auth.uid()
    )
);
-- 6. Indexes
CREATE INDEX IF NOT EXISTS idx_projects_owner_id ON projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_builds_project_id ON builds(project_id);
CREATE INDEX IF NOT EXISTS idx_sessions_project_id ON sessions(project_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_feedback_session_id ON feedback(session_id);
CREATE INDEX IF NOT EXISTS idx_summaries_session_id ON summaries(session_id);
-- 7. Backfill existing users
INSERT INTO public.users (id, email, role)
SELECT id,
    email,
    'developer'
FROM auth.users ON CONFLICT (id) DO NOTHING;