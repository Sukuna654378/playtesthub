-- Add role column to users table if not present
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';
-- Note: Use a server-side process or Supabase Edge Function / Webhook 
-- to set role only AFTER email confirmed if you want strict control.
-- For example, you can trigger a role change on the first sign-in post-verification.
-- RLS Policy Example
-- Allow project owner to manage only if email is confirmed and they are the owner
-- OR check the 'users' table role.
-- Enable RLS on projects if not already
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can manage projects if verified" ON public.projects FOR ALL USING (
    auth.uid() = owner_id
    AND EXISTS (
        SELECT 1
        FROM auth.users
        WHERE id = auth.uid()
            AND email_confirmed_at IS NOT NULL
    )
);
-- Alternatively, using the 'users' table role
CREATE POLICY "Developers can manage their projects" ON public.projects FOR ALL USING (
    auth.uid() = owner_id
    AND EXISTS (
        SELECT 1
        FROM public.users
        WHERE id = auth.uid()
            AND role IN ('developer', 'admin')
    )
);