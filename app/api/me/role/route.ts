import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export async function GET(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization');
        const token = authHeader?.replace(/^Bearer\s+/, '');

        if (!token) {
            return NextResponse.json({ error: 'Missing token' }, { status: 401 });
        }

        const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Force admin email override
        if (user.email === 'adminplaytesthub@gmail.com') {
            return NextResponse.json({ role: 'admin' });
        }

        // Use supabaseAdmin so RLS never blocks the read
        const { data, error } = await supabaseAdmin
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single();

        if (error || !data) {
            return NextResponse.json({ role: 'visitor' });
        }

        return NextResponse.json({ role: data.role });

    } catch (err) {
        console.error('Me role API error:', err);
        return NextResponse.json({ role: 'visitor' });
    }
}
