-- Add application_data column to store form answers from visitors
ALTER TABLE public.role_requests 
ADD COLUMN IF NOT EXISTS application_data JSONB DEFAULT '{}'::jsonb;
