import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { token } = req.query;

    if (!token || typeof token !== 'string') {
        return res.status(400).json({ error: 'Token is required' });
    }

    try {
        // Fetch session and join with builds if available
        const { data: session, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select(`
                id,
                title,
                project_id,
                start_time,
                end_time,
                build_id,
                builds (
                    id,
                    version,
                    download_url,
                    notes
                )
            `)
            .eq('token', token)
            .single();

        if (sessionError || !session) {
            console.error('Error fetching session by token:', sessionError);
            return res.status(404).json({ error: 'Invalid or expired session token' });
        }

        return res.status(200).json({ session });
    } catch (err) {
        console.error('Unexpected error fetching session:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
