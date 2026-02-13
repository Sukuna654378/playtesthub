'use client';

import { useState } from 'react';

export default function AuthVerifyNotice({ email }: { email: string }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleResend = async () => {
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setMsg('Verification email resent!');
      } else {
        setMsg('Failed to resend. Please try again.');
      }
    } catch {
      setMsg('Error connecting to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-warning/5 border border-warning/20 p-6 rounded-2xl text-center backdrop-blur-sm">
      <svg className="w-10 h-10 text-warning mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
      <p className="text-amber-800 dark:text-amber-300 font-medium mb-4">
        Please verify your email address <br />
        <strong className="text-amber-900 dark:text-amber-200">{email}</strong>
      </p>

      <button
        onClick={handleResend}
        disabled={loading}
        className="bg-warning text-white border-none px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer shadow-lg shadow-warning/20 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Sending...' : 'Resend Verification Link'}
      </button>

      {msg && (
        <p className={`mt-4 text-sm font-medium ${
          msg.includes('resent') ? 'text-success' : 'text-destructive'
        }`}>
          {msg}
        </p>
      )}
    </div>
  );
}
