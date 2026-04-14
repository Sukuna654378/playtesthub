import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { requestId, action } = body;
        
        if (!requestId || (action !== 'approved' && action !== 'rejected')) {
            return NextResponse.json({ error: 'Invalid parameters.' }, { status: 400 });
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

        // Validate user is Admin
        const { data: userData, error: userError } = await supabaseAdmin
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single();

        if (userError || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
            return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
        }

        // Fetch request
        const { data: roleRequest, error: fetchError } = await supabaseAdmin
            .from('role_requests')
            .select('*')
            .eq('id', requestId)
            .single();

        if (fetchError || !roleRequest) {
            return NextResponse.json({ error: 'Role request not found.' }, { status: 404 });
        }

        if (roleRequest.status !== 'pending') {
            return NextResponse.json({ error: 'Request is no longer pending.' }, { status: 400 });
        }

        // Update the request status
        const { error: updateReqError } = await supabaseAdmin
            .from('role_requests')
            .update({ status: action, updated_at: new Date().toISOString() })
            .eq('id', requestId);

        if (updateReqError) {
            return NextResponse.json({ error: 'Failed to update request.' }, { status: 500 });
        }

        // If approved, update the user's role
        if (action === 'approved') {
            const { error: updateRoleError } = await supabaseAdmin
                .from('users')
                .update({ role: roleRequest.requested_role })
                .eq('id', roleRequest.user_id);
            
            if (updateRoleError) {
                return NextResponse.json({ error: 'Failed to update user role.' }, { status: 500 });
            }
        }

        return NextResponse.json({ success: true, message: `Request successfully ${action}.` });

    } catch (error: any) {
        console.error('Manage Role API Error:', error);
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
    }
}
