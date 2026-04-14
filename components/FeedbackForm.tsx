'use client';

import { useState } from 'react';
import { 
  Star, 
  Send, 
  MessageSquare, 
  Clock, 
  AlertCircle, 
  CheckCircle2,
  Mail,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeedbackFormProps {
    sessionToken: string;
    onSuccess?: () => void;
}

export default function FeedbackForm({ sessionToken, onSuccess }: FeedbackFormProps) {
    const [testerEmail, setTesterEmail] = useState('');
    const [rating, setRating] = useState<number>(3);
    const [comment, setComment] = useState('');
    const [playtimeSeconds, setPlaytimeSeconds] = useState<number>(0);
    const [crashCount, setCrashCount] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const response = await fetch('/api/feedback/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_token: sessionToken,
                    tester_email: testerEmail,
                    rating,
                    comment,
                    playtime_seconds: playtimeSeconds,
                    crash_count: crashCount,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to submit feedback');
            }

            setSuccess(true);
            setComment('');
            onSuccess?.();
            
            // Auto hide success message after 5 seconds
            setTimeout(() => setSuccess(false), 5000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
                {/* Email Section */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Mail size={16} className="text-slate-400 dark:text-slate-500" />
                        Your Email Address
                    </label>
                    <input
                        type="email"
                        value={testerEmail}
                        onChange={(e) => setTesterEmail(e.target.value)}
                        required
                        placeholder="e.g. playtester@awesome.com"
                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none dark:text-white"
                    />
                </div>

                {/* Rating Section */}
                <div className="space-y-4">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Star size={16} className="text-slate-400 dark:text-slate-500" />
                          Overall Experience
                        </span>
                        <span className="text-indigo-600 dark:text-indigo-400 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">{rating} out of 5</span>
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className={cn(
                            "flex-1 py-3 rounded-xl border-2 transition-all flex items-center justify-center",
                            rating >= star 
                              ? "bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800/50 text-indigo-600 dark:text-indigo-400" 
                              : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-300 dark:text-slate-600 hover:border-slate-200 dark:hover:border-slate-600"
                          )}
                        >
                          <Star size={24} fill={rating >= star ? "currentColor" : "none"} />
                        </button>
                      ))}
                    </div>
                </div>

                {/* Comments Section */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <MessageSquare size={16} className="text-slate-400 dark:text-slate-500" />
                        Detailed Feedback
                    </label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What did you think about the gameplay, graphics, and controls? Did you find any bugs?"
                        rows={5}
                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none dark:text-white"
                    />
                </div>

                {/* Stats Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <Clock size={16} className="text-slate-400 dark:text-slate-500" />
                            Total Playtime (min)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={Math.round(playtimeSeconds / 60)}
                            onChange={(e) => setPlaytimeSeconds(parseInt(e.target.value) * 60)}
                            placeholder="0"
                            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none dark:text-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <Zap size={16} className="text-slate-400 dark:text-slate-500" />
                            Crashes Encountered
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={crashCount}
                            onChange={(e) => setCrashCount(parseInt(e.target.value))}
                            placeholder="0"
                            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none dark:text-white"
                        />
                    </div>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-2xl text-red-700 dark:text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
                    <AlertCircle size={18} className="shrink-0" />
                    <p className="font-medium">{error}</p>
                </div>
            )}

            {success && (
                <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl text-emerald-700 dark:text-emerald-400 text-sm animate-in fade-in slide-in-from-top-2">
                    <CheckCircle2 size={18} className="shrink-0" />
                    <p className="font-medium">Thank you! Your feedback helps us build a better game.</p>
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-2 text-lg font-bold shadow-xl shadow-indigo-100 hover:-translate-y-0.5"
            >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    Submit Playtest Report
                  </>
                )}
            </button>
        </form>
    );
}
