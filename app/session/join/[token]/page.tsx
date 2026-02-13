'use client';

import { useEffect, useState, use } from 'react';
import Layout from '@/components/Layout';
import FeedbackForm from '@/components/FeedbackForm';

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
                <div className="text-center py-16">
                    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading session...</p>
                </div>
            </Layout>
        );
    }

    if (error || !session) {
        return (
            <Layout>
                <div className="text-center py-16 max-w-lg mx-auto">
                    <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <svg className="w-8 h-8 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-foreground mb-3">
                        Invalid Session
                    </h1>
                    <p className="text-muted-foreground">
                        {error || 'This session link is invalid or has expired.'}
                    </p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="max-w-3xl mx-auto py-8">
                <div className="p-8 bg-card rounded-2xl border border-border shadow-sm mb-8">
                    <h1 className="text-2xl font-extrabold text-card-foreground mb-3 tracking-tight">
                        {session.title}
                    </h1>
                    <p className="text-muted-foreground mb-6">
                        Welcome to this playtest session! Please download the game, play it, and share your feedback below.
                    </p>

                    {session.start_time && (
                        <div className="mb-4">
                            <span className="text-sm font-semibold text-foreground">Session Period:</span>
                            <p className="text-sm text-muted-foreground">
                                {new Date(session.start_time).toLocaleDateString()}
                                {session.end_time && ` - ${new Date(session.end_time).toLocaleDateString()}`}
                            </p>
                        </div>
                    )}

                    <div className="p-6 bg-primary/5 rounded-2xl border border-primary/20 mt-6">
                        <h3 className="text-lg font-bold text-card-foreground mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Download Game Build
                        </h3>

                        {session.builds ? (
                            <>
                                <div className="mb-4">
                                    <p className="font-bold text-primary text-sm mb-1">
                                        Version: {session.builds.version}
                                    </p>
                                    {session.builds.notes && (
                                        <p className="text-sm text-muted-foreground italic">
                                            &quot;{session.builds.notes}&quot;
                                        </p>
                                    )}
                                </div>
                                <a
                                    href={session.builds.download_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block bg-foreground text-background px-6 py-3 rounded-xl text-sm font-semibold no-underline shadow-lg hover:-translate-y-0.5 transition-all"
                                >
                                    Download Now
                                </a>
                            </>
                        ) : (
                            <>
                                <p className="text-sm text-muted-foreground mb-3">
                                    No build has been linked to this session by the developer yet.
                                </p>
                                <button
                                    disabled
                                    className="bg-secondary text-muted-foreground px-5 py-2.5 rounded-xl text-sm font-semibold cursor-not-allowed border-none"
                                >
                                    No Build Available
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div className="p-8 bg-card rounded-2xl border border-border shadow-sm">
                    <h2 className="text-xl font-bold text-card-foreground mb-6">
                        Submit Your Feedback
                    </h2>
                    <FeedbackForm
                        sessionToken={token}
                        onSuccess={() => {}}
                    />
                </div>
            </div>
        </Layout>
    );
}
