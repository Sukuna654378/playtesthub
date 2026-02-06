import { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin, ensureAdmin } from '../../../server/supabaseAdmin';
import { resend } from '../../../lib/resend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    ensureAdmin();

    // 1. Generate the confirmation link using Supabase Admin
    // For an existing user, we can use 'magiclink' to get a login link that acts as verification
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: {
        redirectTo: `${req.headers.origin}/auth/confirm`,
      },
    });

    if (linkError) {
      return res.status(400).json({ message: linkError.message });
    }

    const { properties } = linkData;
    const confirmationUrl = properties.action_link;

    // 2. Resend the confirmation email via Resend
    const { error: emailError } = await resend.emails.send({
      from: 'PlayTestHub <onboarding@resend.dev>',
      to: [email],
      subject: 'Verify your PlayTestHub account (Resent)',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; borderRadius: 12px;">
          <h1 style="color: #6366f1;">Verify your account</h1>
          <p>You requested a new verification link. Please click the button below to verify your email address.</p>
          <div style="margin: 30px 0;">
            <a href="${confirmationUrl}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">If you didn't request this, you can safely ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="color: #999; font-size: 12px;">PlayTestHub - The modern platform for playtesting.</p>
        </div>
      `,
    });

    if (emailError) {
      return res.status(500).json({ message: 'Failed to resend verification email.' });
    }

    return res.status(200).json({ ok: true });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
}
