import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    if (req.method === 'DELETE') {
        try {
            console.log(`[API] Attempting to delete session: ${id}`);
            
            // Delete session - related summaries will be deleted by DB CASCADE
            const { error, count } = await supabaseAdmin
                .from('sessions')
                .delete({ count: 'exact' })
                .eq('id', id);

            if (error) {
                console.error('[API] Supabase error deleting session:', error);
                return res.status(500).json({ 
                    error: error.message,
                    details: error.details,
                    hint: error.hint
                });
            }

            console.log(`[API] Successfully deleted session: ${id}. Rows affected: ${count}`);
            return res.status(200).json({ 
                message: 'Session deleted successfully',
                deletedCount: count 
            });
        } catch (err: any) {
            console.error('[API] Unexpected error during session deletion:', err);
            return res.status(500).json({ 
                error: 'Internal server error',
                message: err.message
            });
        }
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}
