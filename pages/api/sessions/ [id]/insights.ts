import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { callLLMSummarize } from '@/lib/llm';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST' && req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    try {
        // 1. Fetch internal stats
        // We'll calculate them here to avoid an internal network request to ourselves
        const { data: feedback, error: feedbackError } = await supabaseAdmin
            .from('feedback')
            .select('overall_rating, play_duration_seconds, crash_count, feedback_text')
            .eq('session_id', id);

        if (feedbackError) throw feedbackError;

        // 1b. Fetch session meta for the prompt
        const { data: sessionMeta, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select('title, created_at')
            .eq('id', id)
            .single();

        if (sessionError) throw sessionError;

        const testersCount = feedback.length;
        if (testersCount === 0) {
            return res.status(400).json({ error: 'No feedback available for this session.' });
        }

        const totalRating = feedback.reduce((sum, f) => sum + (f.overall_rating || 0), 0);
        const avgRating = (totalRating / testersCount).toFixed(2);
        const crashCount = feedback.filter(f => (f.crash_count || 0) > 0).length;
        const crashRate = ((crashCount / testersCount) * 100).toFixed(2);
        const avgPlaytime = Math.round(feedback.reduce((sum, f) => sum + (f.play_duration_seconds || 0), 0) / testersCount);

        const stats = {
            testers_count: testersCount,
            average_rating: avgRating,
            average_playtime_seconds: avgPlaytime,
            crash_rate: `${crashRate}%`
        };

        // 2. Collect textual comments
        const comments = feedback
            .map(f => f.feedback_text)
            .filter(t => t && t.trim().length > 0);

        // 3. Prepare data for LLM
        const feedbackItems = feedback.map(f => ({
            rating: f.overall_rating || 0,
            comment: f.feedback_text || '',
            playtime: f.play_duration_seconds,
            crash_count: f.crash_count
        }));

        const meta = {
            title: sessionMeta.title || 'Untitled Session',
            start_time: sessionMeta.created_at
        };

        // 4. Call LLM
        const summary = await callLLMSummarize(feedbackItems, meta);

        // 5. Store result in summaries table
        const { data: summaryRecord, error: summaryError } = await supabaseAdmin
            .from('summaries')
            .insert({
                session_id: id,
                summary_text: summary.summary,
                top_bugs: summary.top_bugs,
                action_items: summary.action_items
            })
            .select()
            .single();

        if (summaryError) throw summaryError;

        // 6. Return JSON
        return res.status(200).json({ insights: summaryRecord });

    } catch (err: any) {
        console.error('Error generating AI insights:', err);
        return res.status(500).json({ error: err.message || 'Internal server error' });
    }
}
