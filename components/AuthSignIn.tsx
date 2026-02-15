import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabaseClient';
import { 
  Mail, 
  Lock, 
  LogIn, 
  AlertCircle, 
  RefreshCcw,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AuthSignIn() {
  const router = useRouter();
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
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={18} className="shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}
        
        {needsVerification && (
          <div className="p-5 bg-amber-50 border border-amber-100 rounded-2xl text-amber-800 space-y-3 animate-in fade-in slide-in-from-top-2">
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
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 ml-1">
              <Mail size={16} className="text-slate-400" />
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 ml-1">
              <Lock size={16} className="text-slate-400" />
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading} 
          className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-2 text-lg font-bold shadow-xl shadow-indigo-100 hover:-translate-y-0.5 active:translate-y-0"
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
      </form>
    </div>
  );
}
