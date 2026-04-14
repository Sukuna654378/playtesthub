-- STEP 1: Drop the old check constraint that doesn't include 'visitor'
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;

-- STEP 2: Add the updated constraint that includes all roles
ALTER TABLE public.users
ADD CONSTRAINT users_role_check
CHECK (role IN ('developer', 'tester', 'admin', 'super_admin', 'visitor'));

-- STEP 3: Now backfill existing users with the correct roles
INSERT INTO public.users (id, email, role)
SELECT 
    id,
    email,
    CASE WHEN email = 'adminplaytesthub@gmail.com' THEN 'admin' ELSE 'visitor' END
FROM auth.users 
ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;

-- STEP 4: Verify results
SELECT id, email, role FROM public.users ORDER BY created_at DESC;
