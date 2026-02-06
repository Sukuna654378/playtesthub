import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';
import { callLLMSummarize } from '@/lib/llm';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    try {
        // 1. Fetch statistics from internal endpoint
        const protocol = req.headers['x-forwarded-proto'] || 'http';
        const host = req.headers.host;
        const statsRes = await fetch(`${protocol}://${host}/api/sessions/${id}/stats`);
        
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

        const feedbackItems = feedback.map(f => ({
            rating: f.rating || 0,
            comment: f.comment || '',
            playtime: f.playtime_seconds,
            crash_count: f.crash_count
        }));

        // 3. Fetch Session Meta
        const { data: session, error: sessionError } = await supabaseAdmin
            .from('sessions')
            .select('title, start_time')
            .eq('id', id)
            .single();

        if (sessionError) throw sessionError;

        const sessionMeta = {
            title: session.title,
            start_time: session.start_time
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
