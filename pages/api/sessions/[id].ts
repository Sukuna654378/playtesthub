import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { supabase } from '@/lib/supabaseClient';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

    if (req.method === 'DELETE') {
        try {
            // Verify ownership via join
            const { data: session } = await supabaseAdmin
                .from('sessions')
                .select('id, projects!inner(owner_id)')
                .eq('id', id)
                .single();

            if (!session || (session.projects as any).owner_id !== user.id) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            const { error, count } = await supabaseAdmin
                .from('sessions')
                .delete({ count: 'exact' })
                .eq('id', id);

            if (error) {
                console.error('[API] Supabase error deleting session:', error);
                return res.status(500).json({ error: error.message });
            }

            return res.status(200).json({ message: 'Session deleted successfully', deletedCount: count });
        } catch (err: any) {
            return res.status(500).json({ error: 'Internal server error', message: err.message });
        }
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}
