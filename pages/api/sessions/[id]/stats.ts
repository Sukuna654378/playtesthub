import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    try {
        // Verify session exists
        const { data: session, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select('id')
            .eq('id', id)
            .single();

        if (sessionError || !session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        // Fetch feedback for the session
        const { data: feedback, error: feedbackError } = await supabaseAdmin
            .from('feedback')
            .select('overall_rating, play_duration_seconds, crash_count')
            .eq('session_id', id);

        if (feedbackError) {
            console.error('Error fetching feedback:', feedbackError);
            return res.status(500).json({ error: feedbackError.message });
        }

        const testersCount = feedback.length;
        
        if (testersCount === 0) {
            return res.status(200).json({
                testers_count: 0,
                average_rating: 0,
                rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
                average_playtime_seconds: 0,
                crash_rate: 0
            });
        }

        const totalRating = feedback.reduce((sum, f) => sum + (f.overall_rating || 0), 0);
        const totalPlaytime = feedback.reduce((sum, f) => sum + (f.play_duration_seconds || 0), 0);
        const sessionsWithCrash = feedback.filter(f => (f.crash_count || 0) > 0).length;

        const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        feedback.forEach(f => {
            const r = f.overall_rating;
            if (r >= 1 && r <= 5) {
                ratingDistribution[r]++;
            }
        });

        const stats = {
            testers_count: testersCount,
            average_rating: parseFloat((totalRating / testersCount).toFixed(2)),
            rating_distribution: ratingDistribution,
            average_playtime_seconds: Math.round(totalPlaytime / testersCount),
            crash_rate: parseFloat(((sessionsWithCrash / testersCount) * 100).toFixed(2))
        };

        return res.status(200).json(stats);

    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
