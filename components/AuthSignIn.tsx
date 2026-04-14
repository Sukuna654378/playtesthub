import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabaseClient';
import { 
  Mail, 
  Lock, 
  LogIn, 
  AlertCircle, 
  RefreshCcw,
  CheckCircle2,
  Github,
  Chrome
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { type Provider } from '@supabase/supabase-js';

export default function AuthSignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ssoLoading, setSsoLoading] = useState<Provider | null>(null);

  const handleSSOSignIn = async (provider: Provider) => {
    setSsoLoading(provider);
    setError(null);
    try {
      const { error: ssoError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/confirm`,
        },
      });
      if (ssoError) throw ssoError;
    } catch (err: any) {
      setError(err.message || `Failed to sign in with ${provider}`);
      setSsoLoading(null);
    }
  };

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
    } else if (data.user) {
      if (!data.user.email_confirmed_at) {
        setNeedsVerification(true);
      } else {
        router.push('/dashboard');
        router.refresh();
      }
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
    } catch (err) {
      setError('Error resending verification');
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSignIn} className="space-y-5">
        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-2xl text-red-700 dark:text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={18} className="shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}
        
        {needsVerification && (
          <div className="p-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/50 rounded-2xl text-amber-800 dark:text-amber-500 space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2 font-bold">
              <AlertCircle size={18} />
              Verification Required
            </div>
            <p className="text-sm leading-relaxed font-medium">
              Please verify your email to continue. Check your spam folder if you don't see it.
            </p>
            <button 
              type="button" 
              onClick={handleResend}
              className="inline-flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-amber-700 transition-colors shadow-sm"
            >
              <RefreshCcw size={14} />
              Resend Link
            </button>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 ml-1">
              <Mail size={16} className="text-slate-400 dark:text-slate-500" />
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 ml-1">
              <Lock size={16} className="text-slate-400 dark:text-slate-500" />
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none dark:text-white"
            />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading || !!ssoLoading} 
          className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-2 text-lg font-bold shadow-xl shadow-indigo-100 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <LogIn size={20} />
              Sign In
            </>
          )}
        </button>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200 dark:border-slate-800"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white dark:bg-[#0f172a] px-4 text-slate-500 dark:text-slate-400 font-bold tracking-widest">Or continue with</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleSSOSignIn('github')}
            disabled={loading || !!ssoLoading}
            className="flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {ssoLoading === 'github' ? (
              <div className="w-5 h-5 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
            ) : (
              <Github size={20} />
            )}
            GitHub
          </button>
          
          <button
            type="button"
            onClick={() => handleSSOSignIn('google')}
            disabled={loading || !!ssoLoading}
            className="flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {ssoLoading === 'google' ? (
              <div className="w-5 h-5 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
            ) : (
              <Chrome size={20} />
            )}
            Google
          </button>
        </div>
      </form>
    </div>
  );
}
