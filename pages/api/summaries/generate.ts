import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { callLLMSummarize } from '@/lib/llm';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { session_id } = req.body;

    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

    try {
        // Verify session and project ownership
        const { data: session, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select('*, projects!inner(owner_id)')
            .eq('id', session_id)
            .single();

        if (sessionError || !session || (session.projects as any).owner_id !== user.id) {
            return res.status(404).json({ error: 'Session not found or unauthorized' });
        }

        // Fetch all feedback for this session
        const { data: feedbackList, error: feedbackError } = await supabaseAdmin
            .from('feedback')
            .select('*')
            .eq('session_id', session_id)
            .order('created_at', { ascending: true });

        if (feedbackError) {
            console.error('Error fetching feedback:', feedbackError);
            return res.status(500).json({ error: feedbackError.message });
        }

        if (!feedbackList || feedbackList.length === 0) {
            return res.status(400).json({ error: 'No feedback available for this session' });
        }

        // Aggregate feedback data
        const totalFeedback = feedbackList.length;
        const avgRating = feedbackList
            .filter(f => f.rating)
            .reduce((sum, f) => sum + (f.rating || 0), 0) /
            feedbackList.filter(f => f.rating).length || 0;

        const totalCrashes = feedbackList.reduce((sum, f) => sum + (f.crash_count || 0), 0);
        const avgPlaytime = feedbackList
            .filter(f => f.playtime_seconds)
            .reduce((sum, f) => sum + (f.playtime_seconds || 0), 0) /
            feedbackList.filter(f => f.playtime_seconds).length || 0;

        // Extract bugs/issues from comments
        const topBugs = feedbackList
            .filter(f => f.comment && (
                f.comment.toLowerCase().includes('bug') ||
                f.comment.toLowerCase().includes('crash') ||
                f.comment.toLowerCase().includes('error') ||
                f.comment.toLowerCase().includes('issue')
            ))
            .map(f => ({
                tester: f.tester_email,
                comment: f.comment,
                rating: f.rating,
            }))
            .slice(0, 5);

        // Transform feedback for LLM function
        const feedbackItems = feedbackList.map(f => ({
            rating: f.rating || 0,
            comment: f.comment || '',
            playtime: f.playtime_seconds,
            crash_count: f.crash_count,
        }));

        const sessionMeta = {
            title: session.title,
            start_time: session.start_time,
        };

        // Call LLM to generate structured summary
        const llmResult = await callLLMSummarize(feedbackItems, sessionMeta);

        // Store summary in database
        const { data: summary, error: summaryError } = await supabaseAdmin
            .from('summaries')
            .upsert({
                session_id,
                summary_text: JSON.stringify({
                    summary: llmResult.summary,
                    stats: llmResult.stats
                }),
                top_bugs: llmResult.top_bugs,
                action_items: llmResult.action_items,
            })
            .select()
            .single();

        if (summaryError) {
            console.error('Error storing summary:', summaryError);
            return res.status(500).json({ error: summaryError.message });
        }

        return res.status(201).json({
            summary,
            stats: {
                total_feedback: totalFeedback,
                avg_rating: parseFloat(avgRating.toFixed(1)),
                total_crashes: totalCrashes,
                avg_playtime_seconds: Math.round(avgPlaytime),
            },
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
