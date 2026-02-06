-- WARNING: This script will delete ALL data from your application tables.
-- Run this in the Supabase SQL Editor.
-- Truncate tables in order of dependency (child to parent)
TRUNCATE TABLE public.summaries CASCADE;
TRUNCATE TABLE public.feedback CASCADE;
TRUNCATE TABLE public.invitations CASCADE;
TRUNCATE TABLE public.testers CASCADE;
TRUNCATE TABLE public.sessions CASCADE;
TRUNCATE TABLE public.builds CASCADE;
TRUNCATE TABLE public.projects CASCADE;
TRUNCATE TABLE public.users CASCADE;
-- If you also want to clear all Auth users (accounts), run this:
-- DELETE FROM auth.users;
-- NOTE: auth.users deletion might require specific permissions or 
-- being run as a superuser/service_role depending on your setup.
-- The CASCADE above handles public schema relations.
-- Reset sequences (optional, for serial IDs)
-- ALTER SEQUENCE users_id_seq RESTART WITH 1;
-- ...etc if using serials, but we use UUIDs mostly.