import type { NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { requireRole, AuthenticatedRequest } from '@/middleware/requireRole';

interface FeedbackItem {
    rating: number;
    playtime_seconds: number;
    crash_count: number;
}

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { id } = req.query;
    const user = req.user;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    try {
        // Verify session exists and belongs to project owned by user
        const { data: session, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select('id, project_id')
            .eq('id', id)
            .single();

        if (sessionError || !session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const { data: project } = await supabaseAdmin
            .from('projects')
            .select('id')
            .eq('id', session.project_id)
            .eq('owner_id', user.id)
            .single();

        if (!project) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        // Fetch feedback for the session (Using updated schema names)
        const { data: feedback, error: feedbackError } = await supabaseAdmin
            .from('feedback')
            .select('rating, playtime_seconds, crash_count')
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

        const totalRating = (feedback as FeedbackItem[]).reduce((sum: number, f: FeedbackItem) => sum + (f.rating || 0), 0);
        const totalPlaytime = (feedback as FeedbackItem[]).reduce((sum: number, f: FeedbackItem) => sum + (f.playtime_seconds || 0), 0);
        const sessionsWithCrash = (feedback as FeedbackItem[]).filter((f: FeedbackItem) => (f.crash_count || 0) > 0).length;

        const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        (feedback as FeedbackItem[]).forEach((f: FeedbackItem) => {
            const r = f.rating;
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

export default requireRole('developer')(handler);
