import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { supabase } from '@/lib/supabaseClient';
import { requireRole, AuthenticatedRequest } from '@/middleware/requireRole';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
    // Middleware already verified token and 'developer' role
    const userId = req.user.id;

    if (req.method === 'GET') {
        return handleGetProjects(userId, req, res);
    } else if (req.method === 'POST') {
        return handleCreateProject(userId, req, res);
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}

export default requireRole('developer')(handler);

// GET /api/projects - List projects OWNED by user
async function handleGetProjects(userId: string, req: NextApiRequest, res: NextApiResponse) {
    try {
        const { data, error } = await supabaseAdmin
            .from('projects')
            .select('*')
            .eq('owner_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching projects:', error);
            return res.status(500).json({ error: error.message });
        }

        return res.status(200).json({ projects: data });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

// POST /api/projects - Create new project for current user
async function handleCreateProject(userId: string, req: NextApiRequest, res: NextApiResponse) {
    const { title, description, public: isPublic } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    try {
        const { data, error } = await supabaseAdmin
            .from('projects')
            .insert({
                owner_id: userId,
                title,
                description: description || null,
                public: isPublic ?? false,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating project:', error);
            return res.status(500).json({ error: error.message });
        }

        return res.status(201).json({ project: data });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
