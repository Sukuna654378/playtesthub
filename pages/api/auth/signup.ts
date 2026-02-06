import { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin, ensureAdmin } from '../../../server/supabaseAdmin';
import { resend } from '../../../lib/resend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    ensureAdmin();

    // 1. Create the user and generate a confirmation link using Supabase Admin
    // We use generateLink to bypass Supabase's built-in email sending
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'signup',
      email,
      password,
      options: {
        redirectTo: `${req.headers.origin}/auth/confirm`,
      },
    });

    if (linkError) {
      return res.status(400).json({ message: linkError.message });
    }

    const { properties } = linkData;
    const confirmationUrl = properties.action_link;

    // 2. Send the confirmation email via Resend
    const { data: emailData, error: emailError } = await resend.emails.send({
      from: 'PlayTestHub <onboarding@resend.dev>', // Use your verified domain in production
      to: [email],
      subject: 'Verify your PlayTestHub account',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; borderRadius: 12px;">
          <h1 style="color: #6366f1;">Welcome to PlayTestHub!</h1>
          <p>Thank you for signing up. Please verify your email address to get started.</p>
          <div style="margin: 30px 0;">
            <a href="${confirmationUrl}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">If you didn't create an account, you can safely ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="color: #999; font-size: 12px;">PlayTestHub - The modern platform for playtesting.</p>
        </div>
      `,
    });

    if (emailError) {
      console.error('Resend Error:', emailError);
      return res.status(500).json({ message: 'Account created but failed to send verification email.' });
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Verification email sent via Resend.' 
    });

  } catch (error: any) {
    console.error('Signup Error:', error);
    return res.status(500).json({ message: error.message });
  }
}
