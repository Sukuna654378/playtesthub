import { createClient } from '@supabase/supabase-js';

/**
 * Script to create a demo admin/developer user in the database
 * Run with: node -r ts-node/register utils/seedAdmin.ts
 * Or: tsx utils/seedAdmin.ts
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error('Missing required environment variables:');
    console.error('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '✗');
    console.error('SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceRoleKey ? '✓' : '✗');
    process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});

async function seedAdminUser() {
    const demoEmail = 'admin@example.com';
    const demoRole = 'admin';

    console.log('🌱 Seeding admin user...');

    try {
        // Create auth user via Supabase Admin API
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: demoEmail,
            email_confirm: true, // Auto-confirm email
        });

        if (authError) {
            console.error('❌ Error creating auth user:', authError.message);
            process.exit(1);
        }

        console.log('✓ Auth user created:', authData.user.id);

        // Insert user row in users table with admin role
        const { error: dbError } = await supabaseAdmin.from('users').insert({
            id: authData.user.id,
            email: demoEmail,
            role: demoRole,
        });

        if (dbError) {
            console.error('❌ Error creating user row in database:', dbError.message);
            process.exit(1);
        }

        console.log('✓ User row created in database');
        console.log('');
        console.log('✅ Admin user seeded successfully!');
        console.log('📧 Email:', demoEmail);
        console.log('👤 Role:', demoRole);
        console.log('🔑 User ID:', authData.user.id);
        console.log('');
        console.log('Use magic link authentication to sign in.');

    } catch (err) {
        console.error('❌ Unexpected error:', err);
        process.exit(1);
    }
}

// Run the seed function
seedAdminUser();
