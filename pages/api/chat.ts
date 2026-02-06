import { NextApiRequest, NextApiResponse } from 'next';
import { callLLMChat } from '@/lib/llm';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'Messages array is required' });
        }

        const reply = await callLLMChat(messages);
        return res.status(200).json({ reply });
    } catch (error: any) {
        console.error('Chat API Error:', error);
        return res.status(500).json({ error: 'Failed to process chat' });
    }
}
