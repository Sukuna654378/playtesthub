import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { requestedRole, applicationData } = body;
        
        if (!requestedRole || (requestedRole !== 'developer' && requestedRole !== 'tester')) {
            return NextResponse.json({ error: 'Invalid role requested.' }, { status: 400 });
        }

        if (!applicationData || !applicationData.fullName || !applicationData.experience) {
            return NextResponse.json({ error: 'Please complete all required application fields.' }, { status: 400 });
        }

        const authHeader = request.headers.get('Authorization');
        const token = authHeader?.replace(/^Bearer\s+/, '');
        
        if (!token) {
            return NextResponse.json({ error: 'Missing authentication token' }, { status: 401 });
        }

        const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Check current role in public.users
        const { data: userData, error: userError } = await supabaseAdmin
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single();

        if (userError || !userData) {
            return NextResponse.json({ error: 'User not found in database.' }, { status: 404 });
        }

        if (userData.role === 'developer' || userData.role === 'tester') {
            return NextResponse.json({ error: 'You already have an assigned role.' }, { status: 403 });
        }

        if (userData.role === 'admin' || userData.role === 'super_admin') {
            return NextResponse.json({ error: 'Admins cannot apply for roles.' }, { status: 403 });
        }

        // Check if there is an existing pending request
        const { data: existingReq, error: reqError } = await supabaseAdmin
            .from('role_requests')
            .select('*')
            .eq('user_id', user.id)
            .eq('status', 'pending')
            .single();

        if (existingReq) {
            return NextResponse.json({ error: 'You already have a pending role request.' }, { status: 400 });
        }

        // Create role request
        const { error: insertError } = await supabaseAdmin
            .from('role_requests')
            .insert({
                user_id: user.id,
                requested_role: requestedRole,
                application_data: applicationData
            });

        if (insertError) {
            console.error('Error creating role request:', insertError);
            return NextResponse.json({ error: 'Failed to create role request.' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Role request submitted successfully.' });

    } catch (error: any) {
        console.error('Apply Role API Error:', error);
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
    }
}
