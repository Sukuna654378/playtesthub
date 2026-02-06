-- Add build_id column to sessions table
-- This allows linking a testing session to a specific build version.
ALTER TABLE sessions
ADD COLUMN IF NOT EXISTS build_id UUID REFERENCES builds(id) ON DELETE CASCADE;
-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_sessions_build_id ON sessions(build_id);