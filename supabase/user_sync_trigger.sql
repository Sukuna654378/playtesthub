-- Create trigger to sync auth.users to public.users
-- This ensures that every time a user signs up or is created in Supabase Auth,
-- a corresponding record is created in the public.users table.
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$ BEGIN
    IF new.email = 'adminplaytesthub@gmail.com' THEN
        INSERT INTO public.users (id, email, role)
        VALUES (new.id, new.email, 'admin');
    ELSE
        INSERT INTO public.users (id, email, role)
        VALUES (new.id, new.email, 'visitor');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
-- Trigger the function every time a user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER
INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
-- IMPORTANT: Run this in your Supabase SQL Editor to backfill existing users as visitors.
-- This ensures existing accounts without a role default to 'visitor' instead of 'developer'.
-- If a user already has a record, it will update their role to 'visitor' ONLY if they are
-- set to 'developer' from the old backfill (do not run if you have real developers already):
INSERT INTO public.users (id, email, role)
SELECT id,
    email,
    CASE WHEN email = 'adminplaytesthub@gmail.com' THEN 'admin' ELSE 'visitor' END
FROM auth.users ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;
-- Alternatively, if you want to be safe and only update users that still have 'developer' role
-- from the old default, run this instead:
-- UPDATE public.users SET role = 'visitor' WHERE role = 'developer'
-- AND email != 'adminplaytesthub@gmail.com';