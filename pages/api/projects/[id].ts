import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { requireRole, AuthenticatedRequest } from '@/middleware/requireRole';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid project ID' });
    }

    const userId = req.user.id;

    if (req.method === 'GET') {
        return handleGetProject(id, userId, req, res);
    } else if (req.method === 'PUT') {
        return handleUpdateProject(id, userId, req, res);
    } else if (req.method === 'DELETE') {
        return handleDeleteProject(id, userId, req, res);
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}

export default requireRole(['developer', 'tester'])(handler);

// GET /api/projects/[id] - Get project if owned by user
async function handleGetProject(id: string, userId: string, req: NextApiRequest, res: NextApiResponse) {
    try {
        const { data: project, error: projectError } = await supabaseAdmin
            .from('projects')
            .select('*')
            .eq('id', id)
            .single();

        if (projectError || !project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        // Check if access is allowed: Owner OR Public
        const isOwner = project.owner_id === userId;
        const isPublic = project.public === true;

        if (!isOwner && !isPublic) {
            return res.status(403).json({ error: 'Unauthorized access to this project' });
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

        // Fetch summaries for sessions
        const sessionIds = sessions?.map(s => s.id) || [];
        let summaries: any[] = [];
        
        if (sessionIds.length > 0 && isOwner) {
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

// PUT /api/projects/[id] - Update project if owned
async function handleUpdateProject(id: string, userId: string, req: NextApiRequest, res: NextApiResponse) {
    const { title, description, public: isPublic } = req.body;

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
            .eq('owner_id', userId)
            .select()
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: 'Project not found or unauthorized' });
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

// DELETE /api/projects/[id] - Delete project if owned
async function handleDeleteProject(id: string, userId: string, req: NextApiRequest, res: NextApiResponse) {
    try {
        const { data, error } = await supabaseAdmin
            .from('projects')
            .delete()
            .eq('id', id)
            .eq('owner_id', userId)
            .select();

        if (error) {
            console.error('Error deleting project:', error);
            return res.status(500).json({ error: error.message });
        }
        
        if (!data || data.length === 0) {
            return res.status(404).json({ error: 'Project not found or you are not the owner' });
        }

        return res.status(200).json({ message: 'Project deleted successfully' });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
