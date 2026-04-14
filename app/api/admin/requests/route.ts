import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export async function GET(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization');
        const token = authHeader?.replace(/^Bearer\s+/, '');

        if (!token) {
            return NextResponse.json({ error: 'Missing authentication token' }, { status: 401 });
        }

        const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify admin role
        const { data: userData } = await supabaseAdmin
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single();

        if (!userData || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Fetch pending requests with user email using supabaseAdmin (bypasses RLS)
        const { data: requests, error: reqError } = await supabaseAdmin
            .from('role_requests')
            .select('id, user_id, requested_role, status, created_at, application_data')
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (reqError) {
            return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 });
        }

        // Fetch user emails separately
        const userIds = (requests || []).map(r => r.user_id);
        let emailMap: Record<string, string> = {};

        if (userIds.length > 0) {
            const { data: users } = await supabaseAdmin
                .from('users')
                .select('id, email')
                .in('id', userIds);

            if (users) {
                emailMap = Object.fromEntries(users.map(u => [u.id, u.email]));
            }
        }

        // Merge email into requests
        const enriched = (requests || []).map(r => ({
            ...r,
            email: emailMap[r.user_id] || 'Unknown'
        }));

        // Fetch user count
        const { count: userCount } = await supabaseAdmin
            .from('users')
            .select('*', { count: 'exact', head: true });

        return NextResponse.json({ requests: enriched, userCount });

    } catch (error: any) {
        console.error('Admin requests API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
