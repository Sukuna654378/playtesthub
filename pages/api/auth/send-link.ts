import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/server/supabaseAdmin';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { email } = req.body;

    if (!email || typeof email !== 'string') {
        return res.status(400).json({ error: 'Email is required' });
    }

    try {
        // Send magic link via Supabase auth
        const { data, error } = await supabaseAdmin.auth.admin.generateLink({
            type: 'magiclink',
            email,
            options: {
                redirectTo: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/callback`,
            },
        });

        if (error) {
            console.error('Error generating magic link:', error);
            return res.status(500).json({ error: error.message });
        }

        // Check if user exists in users table
        const { data: existingUser } = await supabaseAdmin
            .from('users')
            .select('id')
            .eq('email', email)
            .single();

        // If new user, create user row with default role 'developer'
        if (!existingUser && data.user) {
            const { error: insertError } = await supabaseAdmin.from('users').insert({
                id: data.user.id,
                email: email,
                role: 'developer',
            });

            if (insertError) {
                console.error('Error creating user row:', insertError);
                // Don't fail the request if user creation fails
            }
        }

        return res.status(200).json({
            message: 'Magic link sent successfully',
            link: data.properties?.action_link, // For development/testing
        });
    } catch (err) {
        console.error('Unexpected error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
