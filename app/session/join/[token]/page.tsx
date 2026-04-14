'use client';

import { useEffect, useState, use } from 'react';
import Layout from '@/components/Layout';
import FeedbackForm from '@/components/FeedbackForm';
import { 
  Download, 
  Gamepad2, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  Loader2,
  Info,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Build {
    id: string;
    version: string;
    download_url: string;
    notes: string;
}

interface Session {
    id: string;
    title: string;
    project_id: string;
    start_time: string | null;
    end_time: string | null;
    build_id: string | null;
    builds?: Build;
}

export default function SessionJoinPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = use(params);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (token) {
            fetchSession();
        }
    }, [token]);

    const fetchSession = async () => {
        try {
            const response = await fetch(`/api/sessions/join/${token}`);
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Invalid or expired session link');
            }
            
            const data = await response.json();
            setSession(data.session);
        } catch (err: any) {
            setError(err.message || 'Invalid or expired session link');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500 dark:text-slate-400">
                    <Loader2 className="animate-spin mb-4 text-indigo-600 dark:text-indigo-400" size={40} />
                    <p className="text-xl font-medium">Preparing your playtest session...</p>
                </div>
            </Layout>
        );
    }

    if (error || !session) {
        return (
            <Layout>
                <div className="max-w-md mx-auto mt-20 text-center space-y-6 animate-in fade-in slide-in-from-bottom-8">
                    <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto text-red-500 dark:text-red-400">
                      <AlertTriangle size={40} />
                    </div>
                    <div className="space-y-2">
                      <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Access Denied</h1>
                      <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                          {error || 'This session link is invalid, expired, or has been deactivated by the developer.'}
                      </p>
                    </div>
                    <div className="pt-4">
                      <a href="/" className="btn-secondary px-8 py-3 rounded-xl font-bold">
                        Return to PlayTestHub
                      </a>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="max-w-4xl mx-auto py-10 px-4 space-y-12">
                {/* Hero / Session Heading */}
                <div className="text-center space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-900/50">
                      <Gamepad2 size={14} />
                      Active Playtest Session
                    </div>
                    <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight md:text-6xl">
                        {session.title}
                    </h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
                        Welcome to the playtest! Your feedback is invaluable in helping the development team create the best possible experience.
                    </p>
                    
                    {session.start_time && (
                      <div className="flex items-center justify-center gap-6 text-sm font-bold text-slate-400 pt-2">
                        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm dark:shadow-none">
                          <Calendar size={16} className="text-indigo-500 dark:text-indigo-400" />
                          <span>
                            Started: {new Date(session.start_time).toLocaleDateString()}
                          </span>
                        </div>
                        {session.end_time && (
                          <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm dark:shadow-none text-red-400">
                            <Clock size={16} />
                            <span>
                              Closing: {new Date(session.end_time).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                    {/* Instructions & Download */}
                    <div className="md:col-span-5 space-y-8">
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-white shadow-2xl shadow-indigo-200 dark:shadow-none relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                              <Download size={120} />
                            </div>
                            
                            <h3 className="text-2xl font-black mb-6 relative z-10">Step 1: Get the Game</h3>
                            
                            {session.builds ? (
                                <div className="space-y-6 relative z-10">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-indigo-400 font-black text-sm uppercase tracking-wider">
                                          <Info size={14} />
                                          Version {session.builds.version}
                                        </div>
                                        {session.builds.notes && (
                                            <p className="text-slate-400 text-sm leading-relaxed italic">
                                                "{session.builds.notes}"
                                            </p>
                                        )}
                                    </div>
                                    <a
                                        href={session.builds.download_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-3 w-full justify-center bg-white text-slate-900 px-6 py-4 rounded-2xl font-black text-lg hover:bg-slate-100 transition-all active:scale-95 shadow-lg"
                                    >
                                        <Download size={20} />
                                        Download Build
                                    </a>
                                </div>
                            ) : (
                                <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700 relative z-10">
                                    <AlertTriangle className="text-amber-400 mb-2" size={24} />
                                    <p className="text-slate-400 text-sm font-medium">
                                        The developer hasn't linked a specific build for download yet. Check back soon!
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
                          <h3 className="text-xl font-black text-slate-900 dark:text-white">Step 2: Play & Observe</h3>
                          <ul className="space-y-4">
                            {[
                              "Check out all the core features",
                              "Take note of any bugs or crashes",
                              "Look for ways to improve the UI",
                              "Pay attention to overall game feel"
                            ].map((instruction, i) => (
                              <li key={i} className="flex gap-3 text-slate-500 dark:text-slate-400 font-medium">
                                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                                <span>{instruction}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                    </div>

                    {/* Feedback Form */}
                    <div className="md:col-span-7">
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 md:p-10 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none space-y-8">
                            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-8">
                                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                                    Step 3: Share Feedback
                                    <ChevronRight className="text-indigo-600 dark:text-indigo-400" size={24} />
                                </h2>
                                <p className="text-slate-500 dark:text-slate-400 font-medium">
                                    Finished playing? Let the developers know what you think. Your input directly influences future updates.
                                </p>
                            </div>

                            <FeedbackForm
                                sessionToken={token}
                                onSuccess={() => {
                                    // Feedback handled within the form success state
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
