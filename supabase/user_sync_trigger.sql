-- Create trigger to sync auth.users to public.users
-- This ensures that every time a user signs up or is created in Supabase Auth,
-- a corresponding record is created in the public.users table.
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$ BEGIN
INSERT INTO public.users (id, email, role)
VALUES (new.id, new.email, 'developer');
RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
-- Trigger the function every time a user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER
INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
-- CRITICAL: Backfill existing users
-- Run this ONCE in the SQL Editor to sync your current account!
INSERT INTO public.users (id, email, role)
SELECT id,
    email,
    'developer'
FROM auth.users ON CONFLICT (id) DO NOTHING;
-- If you still see the error with ID 80d666cc-6f3a-49a8-8607-0e15c88802d2,
-- you can run this specific command (replace with your email):
-- INSERT INTO public.users (id, email, role)
-- VALUES ('80d666cc-6f3a-49a8-8607-0e15c88802d2', 'your-email@example.com', 'developer')
-- ON CONFLICT (id) DO NOTHING;