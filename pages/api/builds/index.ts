import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { supabase } from '@/lib/supabaseClient';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

    if (req.method === 'GET') {
        const { project_id } = req.query;
        if (!project_id || typeof project_id !== 'string') return res.status(400).json({ error: 'project_id is required' });

        try {
            // Verify project access: Owner OR Public
            const { data: project } = await supabaseAdmin
                .from('projects')
                .select('id, public, owner_id')
                .eq('id', project_id)
                .single();

            if (!project) return res.status(404).json({ error: 'Project not found' });
            
            const isOwner = project.owner_id === user.id;
            const isPublic = project.public === true;

            if (!isOwner && !isPublic) {
                return res.status(403).json({ error: 'Forbidden' });
            }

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
            // Verify project ownership
            const { data: project } = await supabaseAdmin.from('projects').select('id').eq('id', project_id).eq('owner_id', user.id).single();
            if (!project) return res.status(403).json({ error: 'Forbidden' });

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
        if (!id || typeof id !== 'string') return res.status(400).json({ error: 'id is required' });

        try {
            // Verify ownership through join
            const { data: build } = await supabaseAdmin
                .from('builds')
                .select('id, projects!inner(owner_id)')
                .eq('id', id)
                .single();

            if (!build || (build.projects as any).owner_id !== user.id) {
                return res.status(403).json({ error: 'Forbidden' });
            }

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
