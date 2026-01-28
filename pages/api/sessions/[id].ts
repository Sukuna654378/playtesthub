import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    if (req.method === 'DELETE') {
        try {
            // Delete related summaries first (if not cascading)
            await supabaseAdmin
                .from('summaries')
                .delete()
                .eq('session_id', id);

            // Delete session
            const { error } = await supabaseAdmin
                .from('sessions')
                .delete()
                .eq('id', id);

            if (error) {
                console.error('Error deleting session:', error);
                return res.status(500).json({ error: error.message });
            }

            return res.status(200).json({ message: 'Session deleted successfully' });
        } catch (err) {
            console.error('Unexpected error:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}
