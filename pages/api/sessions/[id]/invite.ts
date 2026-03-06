import { NextApiResponse } from 'next';
import { requireRole, AuthenticatedRequest } from '@/middleware/requireRole';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { randomBytes } from 'crypto';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { id } = req.query;
    const { tester_email } = req.body;
    const user = req.user;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    if (!tester_email) {
        return res.status(400).json({ error: 'tester_email is required' });
    }

    try {
        // Verify session belongs to project owned by user
        const { data: session, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select('id, token, project_id')
            .eq('id', id)
            .single();

        if (sessionError || !session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const { data: project } = await supabaseAdmin
            .from('projects')
            .select('id')
            .eq('id', session.project_id)
            .eq('owner_id', user.id)
            .single();

        if (!project) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        // Generate unique invitation token
        const inviteToken = randomBytes(32).toString('hex');

        // Create invitation record
        const { data, error } = await supabaseAdmin
            .from('invitations')
            .insert({
                session_id: id,
                tester_email,
                token: inviteToken,
                accepted: false,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating invitation:', error);
            return res.status(500).json({ error: error.message });
        }

        // Log sent status
        console.log('Invitation sent:', {
            session_id: id,
            tester_email,
            token: inviteToken,
            sent_at: data.sent_at,
        });

        return res.status(201).json({
            invitation: data,
            token: inviteToken,
            session_token: session.token,
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

export default requireRole('developer')(handler);
