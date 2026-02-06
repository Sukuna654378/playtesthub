
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

async function diagnose() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  const env = {};
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split('\n').forEach(line => {
      const [key, ...val] = line.split('=');
      if (key) env[key.trim()] = val.join('=').trim();
    });
  }

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Error: Missing environment variables');
    return;
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const targetId = '80d666cc-6f3a-49a8-8607-0e15c88802d2';

  console.log(`Checking diagnostic for ID: ${targetId}`);

  // 1. Check Auth
  const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
  const authUser = authUsers?.users?.find(u => u.id === targetId);
  console.log('Auth User:', authUser ? `Found (Email: ${authUser.email})` : 'NOT FOUND');

  // 2. Check Public Users
  const { data: publicUser, error: publicError } = await supabase
    .from('users')
    .select('*')
    .eq('id', targetId)
    .single();

  if (publicError) {
    console.log('Public User by ID Error:', publicError.message);
    
    // Check by Email
    if (authUser && authUser.email) {
      const { data: userByEmail, error: emailError } = await supabase
        .from('users')
        .select('*')
        .eq('email', authUser.email)
        .single();
        
      if (userByEmail) {
        console.log('CONFLICT DETECTED: A user with this email exists in public.users but with a DIFFERENT ID:', userByEmail.id);
      } else {
        console.log('No user with this email found in public.users either.');
      }
    }
  } else {
    console.log('Public User Found:', publicUser);
  }

  // 3. Check Projects table constraints
  const { data: constraints, error: constError } = await supabase.rpc('get_table_constraints', { t_name: 'projects' });
  if (constError) {
      // If RPC doesn't exist, try a raw query if possible or just skip
  }
}

diagnose();
