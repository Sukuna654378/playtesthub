import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { supabase } from '@/lib/supabaseClient';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    // Standard Auth Header Extraction
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    // Verify User via Supabase Client (Standard JWT verification)
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    if (req.method === 'GET') {
        return handleGetProjects(user.id, req, res);
    } else if (req.method === 'POST') {
        return handleCreateProject(user.id, req, res);
    } else {
        return res.status(405).json({ error: 'Method not allowed' });
    }
}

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
