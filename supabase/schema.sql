-- PlayTestHub Database Schema
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('developer', 'tester', 'admin', 'visitor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Role requests table
CREATE TABLE role_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    requested_role TEXT NOT NULL CHECK (requested_role IN ('developer', 'tester')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    public BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Builds table
CREATE TABLE builds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    version TEXT NOT NULL,
    metadata JSONB,
    storage_path TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    download_url VARCHAR(255),
    notes TEXT
);
-- Sessions table
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    start_time TIMESTAMPTZ,
    end_time TIMESTAMPTZ,
    token TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Testers table
CREATE TABLE testers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT NOT NULL,
    name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Invitations table
CREATE TABLE invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    tester_email TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted BOOLEAN NOT NULL DEFAULT false
);
-- Feedback table
CREATE TABLE feedback (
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
-- Summaries table
CREATE TABLE summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    summary_text TEXT,
    top_bugs JSONB,
    action_items JSONB,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Indexes on foreign keys
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_builds_project_id ON builds(project_id);
CREATE INDEX idx_sessions_project_id ON sessions(project_id);
CREATE INDEX idx_invitations_session_id ON invitations(session_id);
CREATE INDEX idx_feedback_session_id ON feedback(session_id);
CREATE INDEX idx_summaries_session_id ON summaries(session_id);
-- Indexes on token fields
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_invitations_token ON invitations(token);
-- Additional useful indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_testers_email ON testers(email);
CREATE INDEX idx_invitations_tester_email ON invitations(tester_email);
CREATE INDEX idx_feedback_tester_email ON feedback(tester_email);