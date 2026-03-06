import type { NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { requireRole, AuthenticatedRequest } from '@/middleware/requireRole';
import { callLLMSummarize } from '@/lib/llm';

interface FeedbackRow {
    rating: number;
    comment: string;
    playtime_seconds: number;
    crash_count: number;
}

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { id } = req.query;
    const user = req.user;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    try {
        // 0. Verify session belongs to a project owned by the user
        const { data: sessionData, error: sessionFetchError } = await supabaseAdmin
            .from('sessions')
            .select('id, title, start_time, project_id')
            .eq('id', id)
            .single();

        if (sessionFetchError || !sessionData) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const { data: projectData } = await supabaseAdmin
            .from('projects')
            .select('id')
            .eq('id', sessionData.project_id)
            .eq('owner_id', user.id)
            .single();

        if (!projectData) {
            return res.status(403).json({ error: 'Forbidden: You do not own the project for this session' });
        }
        // 1. Fetch statistics from internal endpoint
        const protocol = req.headers['x-forwarded-proto'] || 'http';
        const host = req.headers.host;
        const statsRes = await fetch(`${protocol}://${host}/api/sessions/${id}/stats`, {
            headers: {
                'Authorization': req.headers.authorization || ''
            }
        });
        
        if (!statsRes.ok) {
            return res.status(statsRes.status).json({ error: 'Failed to fetch session statistics' });
        }
        
        const stats = await statsRes.json();

        // 2. Fetch textual feedback comments
        const { data: feedback, error: feedbackError } = await supabaseAdmin
            .from('feedback')
            .select('rating, comment, playtime_seconds, crash_count')
            .eq('session_id', id);

        if (feedbackError) throw feedbackError;

        if (!feedback || feedback.length === 0) {
            return res.status(400).json({ error: 'No feedback available to generate insights' });
        }

        const feedbackItems = (feedback as FeedbackRow[]).map(f => ({
            rating: f.rating || 0,
            comment: f.comment || '',
            playtime: f.playtime_seconds,
            crash_count: f.crash_count
        }));

        const sessionMeta = {
            title: sessionData.title,
            start_time: sessionData.start_time
        };

        // 4. Call LLM Summarize with Stats and Comments via Prompt
        const llmResult = await callLLMSummarize(feedbackItems, sessionMeta);

        // 5. Store the result in table "summaries"
        const { data: summaryRecord, error: summaryError } = await supabaseAdmin
            .from('summaries')
            .upsert({
                session_id: id,
                summary_text: JSON.stringify({
                    summary: llmResult.summary,
                    stats: llmResult.stats
                }),
                top_bugs: llmResult.top_bugs,
                action_items: llmResult.action_items,
            })
            .select()
            .single();

        if (summaryError) throw summaryError;

        // 6. Return the AI insights as JSON
        return res.status(200).json({
            stats,
            insights: {
                ...llmResult,
                id: summaryRecord.id
            }
        });

    } catch (err: any) {
        console.error('Error generating AI insights:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

export default requireRole('developer')(handler);
