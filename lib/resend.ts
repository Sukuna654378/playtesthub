import { Resend } from 'resend';

const resendApiKey = process.env.RESEND_API_KEY;

export const resend = new Resend(resendApiKey);

if (!resendApiKey && process.env.NODE_ENV !== 'production') {
  console.warn('RESEND_API_KEY is missing. Emails will not be sent.');
}
