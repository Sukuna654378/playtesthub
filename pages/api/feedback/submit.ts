import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const {
        session_token,
        tester_email,
        rating,
        comment,
        playtime_seconds,
        crash_count
    } = req.body;

    // Validate required fields
    if (!session_token || !tester_email) {
        return res.status(400).json({ error: 'session_token and tester_email are required' });
    }

    if (rating && (rating < 1 || rating > 5)) {
        return res.status(400).json({ error: 'rating must be between 1 and 5' });
    }

    try {
        // Validate session token and get session ID
        const { data: session, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select('id')
            .eq('token', session_token)
            .single();

        if (sessionError || !session) {
            return res.status(404).json({ error: 'Invalid session token' });
        }

        // Create feedback record
        const { data, error } = await supabaseAdmin
            .from('feedback')
            .insert({
                session_id: session.id,
                tester_email,
                rating: rating || null,
                comment: comment || null,
                playtime_seconds: playtime_seconds || null,
                crash_count: crash_count || null,
            })
            .select()
            .single();

        if (error) {
            console.error('Error submitting feedback:', error);
            return res.status(500).json({ error: error.message });
        }

        return res.status(201).json({
            feedback: data,
            message: 'Feedback submitted successfully',
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
