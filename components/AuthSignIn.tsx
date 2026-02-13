'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function AuthSignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNeedsVerification(false);
    setLoading(true);

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
    } else if (data.user && !data.user.email_confirmed_at) {
      setNeedsVerification(true);
    }
    setLoading(false);
  };

  const handleResend = async () => {
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        alert('Verification email resent!');
      } else {
        const d = await res.json();
        setError(d.message || 'Failed to resend');
      }
    } catch {
      setError('Error resending verification');
    }
  };

  return (
    <div>
      <form onSubmit={handleSignIn} className="flex flex-col gap-1">
        {error && (
          <div className="p-3 bg-destructive/10 border-l-4 border-destructive rounded-lg text-destructive text-sm mb-4">
            {error}
          </div>
        )}

        {needsVerification && (
          <div className="p-4 bg-warning/10 border-l-4 border-warning rounded-xl text-amber-800 dark:text-amber-300 text-sm mb-4">
            <p className="font-bold mb-1">Verification Required</p>
            <p className="mb-3 opacity-90">Please verify your email to continue. Check your spam folder if you don&apos;t see it.</p>
            <button
              type="button"
              onClick={handleResend}
              className="bg-warning text-white border-none px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity"
            >
              Resend Link
            </button>
          </div>
        )}

        <div className="mb-1">
          <label className="text-sm font-medium text-muted-foreground block mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all placeholder:text-muted-foreground/50"
          />
        </div>

        <div className="mb-6">
          <label className="text-sm font-medium text-muted-foreground block mb-1.5">
            Password
          </label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all placeholder:text-muted-foreground/50"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl border-none bg-primary text-primary-foreground text-sm font-semibold cursor-pointer shadow-lg shadow-primary/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
