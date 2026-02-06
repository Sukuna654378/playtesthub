import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        const { project_id } = req.query;
        if (!project_id) return res.status(400).json({ error: 'project_id is required' });

        try {
            const { data, error } = await supabaseAdmin
                .from('builds')
                .select('*')
                .eq('project_id', project_id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return res.status(200).json({ builds: data });
        } catch (err: any) {
            return res.status(500).json({ error: err.message });
        }
    } else if (req.method === 'POST') {
        const { project_id, version, download_url, notes } = req.body;
        if (!project_id || !version) return res.status(400).json({ error: 'project_id and version are required' });

        try {
            const { data, error } = await supabaseAdmin
                .from('builds')
                .insert({ project_id, version, download_url, notes })
                .select()
                .single();

            if (error) throw error;
            return res.status(201).json({ build: data });
        } catch (err: any) {
            return res.status(500).json({ error: err.message });
        }
    } else if (req.method === 'DELETE') {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: 'id is required' });

        try {
            const { error } = await supabaseAdmin
                .from('builds')
                .delete()
                .eq('id', id);

            if (error) throw error;
            return res.status(200).json({ message: 'Build deleted successfully' });
        } catch (err: any) {
            return res.status(500).json({ error: err.message });
        }
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}
