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
    } catch (e) {
      setMsg('Error connecting to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 text-center bg-amber-50/50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/40 rounded-2xl backdrop-blur-sm animate-in fade-in zoom-in-95">
      <div className="text-3xl mb-4">🔑</div>
      <p className="text-amber-800 dark:text-amber-500 font-medium mb-4">
        Please verify your email address <br/>
        <strong className="text-amber-950 dark:text-amber-400">{email}</strong>
      </p>
      
      <button 
        onClick={handleResend} 
        disabled={loading}
        className="px-4 py-2 bg-linear-to-br from-amber-500 to-amber-600 text-white font-semibold rounded-xl text-sm shadow-md shadow-amber-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Sending...' : 'Resend Verification Link'}
      </button>

      {msg && (
        <p className={`mt-4 text-sm font-medium ${msg.includes('resent') ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
          {msg}
        </p>
      )}
    </div>
  );
}
