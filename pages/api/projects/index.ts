import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        return handleGetProjects(req, res);
    } else if (req.method === 'POST') {
        return handleCreateProject(req, res);
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}

// GET /api/projects - List all projects
async function handleGetProjects(req: NextApiRequest, res: NextApiResponse) {
    try {
        const { data, error } = await supabaseAdmin
            .from('projects')
            .select('*')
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

// POST /api/projects - Create new project
async function handleCreateProject(req: NextApiRequest, res: NextApiResponse) {
    const { owner_id, title, description, public: isPublic } = req.body;

    // Validate required fields
    if (!owner_id || !title) {
        return res.status(400).json({ error: 'owner_id and title are required' });
    }

    try {
        const { data, error } = await supabaseAdmin
            .from('projects')
            .insert({
                owner_id,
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
