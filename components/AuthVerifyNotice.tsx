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
    <div style={{ border: '1px solid #ccc', padding: '1rem', borderRadius: '4px' }}>
      <p>Please verify your email address (<strong>{email}</strong>).</p>
      <button onClick={handleResend} disabled={loading}>
        {loading ? 'Sending...' : 'Resend verification'}
      </button>
      {msg && <p>{msg}</p>}
    </div>
  );
}
