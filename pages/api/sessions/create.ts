import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { randomBytes } from 'crypto';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { project_id, title, start_time, end_time, build_id } = req.body;

    // Validate required fields
    if (!project_id || !title) {
        return res.status(400).json({ error: 'project_id and title are required' });
    }

    try {
        // Generate unique join token
        const token = randomBytes(32).toString('hex');

        // Create session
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
