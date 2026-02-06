import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid project ID' });
    }

    if (req.method === 'GET') {
        return handleGetProject(id, req, res);
    } else if (req.method === 'PUT') {
        return handleUpdateProject(id, req, res);
    } else if (req.method === 'DELETE') {
        return handleDeleteProject(id, req, res);
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}

// GET /api/projects/[id] - Get single project with related sessions and summaries
async function handleGetProject(id: string, req: NextApiRequest, res: NextApiResponse) {
    try {
        const { data: project, error: projectError } = await supabaseAdmin
            .from('projects')
            .select('*')
            .eq('id', id)
            .single();

        if (projectError) {
            if (projectError.code === 'PGRST116') {
                return res.status(404).json({ error: 'Project not found' });
            }
            console.error('Error fetching project:', projectError);
            return res.status(500).json({ error: projectError.message });
        }

        // Fetch sessions for this project
        const { data: sessions, error: sessionsError } = await supabaseAdmin
            .from('sessions')
            .select('*')
            .eq('project_id', id)
            .order('created_at', { ascending: false });

        if (sessionsError) {
            console.error('Error fetching sessions:', sessionsError);
        }

        // Fetch summaries for all sessions in this project
        const sessionIds = sessions?.map(s => s.id) || [];
        let summaries: any[] = [];
        
        if (sessionIds.length > 0) {
            const { data, error: summariesError } = await supabaseAdmin
                .from('summaries')
                .select('*')
                .in('session_id', sessionIds)
                .order('generated_at', { ascending: false });
            
            if (summariesError) {
                console.error('Error fetching summaries:', summariesError);
            } else {
                summaries = data || [];
            }
        }

        return res.status(200).json({ 
            project, 
            sessions: sessions || [], 
            summaries: summaries 
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

// PUT /api/projects/[id] - Update project
async function handleUpdateProject(id: string, req: NextApiRequest, res: NextApiResponse) {
    const { title, description, public: isPublic } = req.body;

    // Build update object with only provided fields
    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (isPublic !== undefined) updates.public = isPublic;

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
    }

    try {
        const { data, error } = await supabaseAdmin
            .from('projects')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: 'Project not found' });
            }
            console.error('Error updating project:', error);
            return res.status(500).json({ error: error.message });
        }

        return res.status(200).json({ project: data });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

// DELETE /api/projects/[id] - Delete project
async function handleDeleteProject(id: string, req: NextApiRequest, res: NextApiResponse) {
    try {
        const { error } = await supabaseAdmin
            .from('projects')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting project:', error);
            return res.status(500).json({ error: error.message });
        }

        return res.status(200).json({ message: 'Project deleted successfully' });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
