import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { supabase } from '@/lib/supabaseClient';
import { randomBytes } from 'crypto';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

    const { project_id, title, start_time, end_time, build_id } = req.body;

    if (!project_id || !title) {
        return res.status(400).json({ error: 'project_id and title are required' });
    }

    try {
        // Verify project ownership
        const { data: project } = await supabaseAdmin.from('projects').select('id').eq('id', project_id).eq('owner_id', user.id).single();
        if (!project) return res.status(403).json({ error: 'Forbidden' });

        const token = randomBytes(32).toString('hex');

        const { data, error } = await supabaseAdmin
            .from('sessions')
            .insert({
                project_id,
                title,
                start_time: start_time || null,
                end_time: end_time || null,
                token,
                build_id: build_id || null,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating session:', error);
            return res.status(500).json({ error: error.message });
        }

        return res.status(201).json({
            session: data,
            join_token: token,
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
