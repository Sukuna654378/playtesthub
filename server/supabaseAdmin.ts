import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = createClient(
  supabaseUrl || '',
  serviceRoleKey || ''
);

export const ensureAdmin = () => {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Supabase admin configuration (URL or Service Role Key) is missing');
  }
};
