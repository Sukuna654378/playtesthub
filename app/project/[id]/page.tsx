'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import SessionForm from '@/components/SessionForm';
import BuildForm from '@/components/BuildForm';
import { useUser } from '@/lib/hooks/useUser';
import { supabase } from '@/lib/supabaseClient';

interface Project {
    id: string;
    title: string;
    description: string;
    public: boolean;
    created_at: string;
}

interface Build {
    id: string;
    version: string;
    download_url: string;
    notes: string;
    created_at: string;
}

interface Session {
    id: string;
    title: string;
    token: string;
    start_time: string | null;
    end_time: string | null;
    build_id: string | null;
    created_at: string;
}

interface Summary {
    id: string;
    session_id: string;
    summary_text: string;
    top_bugs: any[];
    action_items: any[];
    created_at: string;
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user, loading: userLoading } = useUser();
    const router = useRouter();
    const [project, setProject] = useState<Project | null>(null);
    const [sessions, setSessions] = useState<Session[]>([]);
    const [builds, setBuilds] = useState<Build[]>([]);
    const [summaries, setSummaries] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(true);
    const [generatingSummary, setGeneratingSummary] = useState(false);
    const [showSessionForm, setShowSessionForm] = useState(false);
    const [showBuildForm, setShowBuildForm] = useState(false);
    const [copiedToken, setCopiedToken] = useState<string | null>(null);

    useEffect(() => {
        if (!userLoading && !user) {
            router.push('/auth');
        }
    }, [user, userLoading, router]);

    const fetchProject = async () => {
        if (!id) return;
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/projects/${id}`, {
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setProject(data.project);
                setSessions(data.sessions || []);
                setSummaries(data.summaries || []);
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('Error response from project API:', response.status, errorData);
            }
        } catch (err) {
            console.error('Network error fetching project:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchBuilds = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/builds?project_id=${id}`, {
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setBuilds(data.builds || []);
            }
        } catch (err) {
            console.error('Error fetching builds:', err);
        }
    };

    useEffect(() => {
        if (user && id) {
            fetchProject();
            fetchBuilds();
        }
    }, [user, id]);

    const deleteSession = async (sessionId: string) => {
        if (!confirm('Are you sure you want to delete this session and its summaries?')) return;

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/sessions/${sessionId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                setSessions(sessions.filter((s: Session) => s.id !== sessionId));
                setSummaries(summaries.filter((s: Summary) => s.session_id !== sessionId));
            } else {
                const errorData = await response.json().catch(() => ({}));
                alert(`Failed to delete session: ${errorData.error || response.statusText}`);
            }
        } catch (err) {
            console.error('Error deleting session:', err);
            alert('Failed to delete session due to a network error. Please check if the server is running.');
        }
    };

    const deleteBuild = async (buildId: string) => {
        if (!confirm('Are you sure you want to delete this build? Sessions linked to this build will also be deleted.')) return;

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/builds?id=${buildId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                setBuilds(builds.filter((b: Build) => b.id !== buildId));
                fetchProject();
            } else {
                const errorData = await response.json().catch(() => ({}));
                alert(`Failed to delete build: ${errorData.error || response.statusText}`);
            }
        } catch (err) {
            console.error('Error deleting build:', err);
        }
    };

    const deleteProject = async () => {
        if (!confirm('Are you sure you want to delete this WHOLE project and ALL its data? This cannot be undone.')) return;

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/projects/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                router.push('/dashboard');
            } else {
                const errorData = await response.json().catch(() => ({}));
                alert(`Failed to delete project: ${errorData.error || response.statusText}`);
            }
        } catch (err) {
            console.error('Error deleting project:', err);
        }
    };

    const generateAIReport = async (sessionId: string) => {
        setGeneratingSummary(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch('/api/summaries/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                body: JSON.stringify({ session_id: sessionId }),
            });
            if (response.ok) {
                const data = await response.json();
                setSummaries([data.summary, ...summaries]);
                alert('AI Summary generated successfully! Scroll down to see it.');
            } else {
                const error = await response.json();
                alert(`Error: ${error.error}`);
            }
        } catch (err) {
            console.error('Error generating summary:', err);
            alert('Failed to generate AI summary.');
        } finally {
            setGeneratingSummary(false);
        }
    };

    const copyToken = (token: string) => {
        navigator.clipboard.writeText(`${window.location.origin}/session/join/${token}`);
        setCopiedToken(token);
        setTimeout(() => setCopiedToken(null), 2000);
    };

    if (userLoading || loading) {
        return (
            <Layout>
                <div className="text-center py-16">
                    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading project...</p>
                </div>
            </Layout>
        );
    }

    if (!user || !project) {
        return (
            <Layout>
                <div className="text-center py-16">
                    <p className="text-muted-foreground text-lg">Project not found</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="py-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-10">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight mb-1">
                            {project.title}
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            {project.description || 'No description provided.'}
                        </p>
                    </div>
                    <button
                        onClick={deleteProject}
                        className="flex items-center gap-2 bg-destructive/10 text-destructive hover:bg-destructive/20 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer border-none transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete Project
                    </button>
                </div>

                {/* Builds + Sessions Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    {/* Builds Section */}
                    <div className="p-6 bg-card rounded-2xl border border-border shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-card-foreground">Builds</h2>
                            <button
                                onClick={() => setShowBuildForm(!showBuildForm)}
                                className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer border-none transition-colors"
                            >
                                {showBuildForm ? 'Cancel' : '+ Add Build'}
                            </button>
                        </div>

                        {showBuildForm && (
                            <div className="mb-6 p-5 bg-muted rounded-xl">
                                <BuildForm
                                    projectId={id}
                                    onSuccess={(newBuild: Build) => {
                                        setBuilds([newBuild, ...builds]);
                                        setShowBuildForm(false);
                                    }}
                                />
                            </div>
                        )}

                        {builds.length === 0 ? (
                            <p className="text-center py-8 text-muted-foreground text-sm">No builds yet.</p>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {builds.map((build: Build) => (
                                    <div key={build.id} className="p-4 border border-border rounded-xl bg-card hover:border-primary/20 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-bold text-card-foreground">{build.version}</h3>
                                            <button
                                                onClick={() => deleteBuild(build.id)}
                                                className="text-destructive/50 hover:text-destructive bg-transparent border-none cursor-pointer p-0.5 transition-colors"
                                                title="Delete Build"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(build.created_at).toLocaleDateString()}
                                        </span>
                                        {build.notes && (
                                            <p className="text-sm text-muted-foreground mt-2">{build.notes}</p>
                                        )}
                                        {build.download_url && (
                                            <a
                                                href={build.download_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 mt-3 text-sm text-primary no-underline font-semibold hover:text-primary/80 transition-colors"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                </svg>
                                                Download Build
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Test Sessions Section */}
                    <div className="p-6 bg-card rounded-2xl border border-border shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-card-foreground">Test Sessions</h2>
                            <button
                                onClick={() => setShowSessionForm(!showSessionForm)}
                                className="bg-foreground text-background hover:opacity-90 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer border-none transition-opacity"
                            >
                                {showSessionForm ? 'Cancel' : '+ New Session'}
                            </button>
                        </div>

                        {showSessionForm && (
                            <div className="mb-6 p-5 bg-muted rounded-xl">
                                <SessionForm
                                    projectId={id}
                                    onSuccess={(data: any) => {
                                        setShowSessionForm(false);
                                        setSessions([data.session, ...sessions]);
                                    }}
                                />
                            </div>
                        )}

                        {sessions.length === 0 ? (
                            <p className="text-center py-8 text-muted-foreground text-sm">No test sessions yet.</p>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {sessions.map((session: Session) => (
                                    <div key={session.id} className="p-4 border border-border rounded-xl relative">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-card-foreground mb-1">{session.title}</h3>
                                                <div className="flex flex-wrap gap-2 items-center mb-3">
                                                    <span className="text-xs text-muted-foreground">
                                                        Created: {new Date(session.created_at).toLocaleDateString()}
                                                    </span>
                                                    {session.build_id && (
                                                        <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded font-semibold">
                                                            {builds.find(b => b.id === session.build_id)?.version || 'Linked Build'}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => deleteSession(session.id)}
                                                className="text-destructive/50 hover:text-destructive bg-transparent border-none cursor-pointer p-0.5 transition-colors"
                                                title="Delete Session"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => copyToken(session.token)}
                                                className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer border-none transition-all text-primary-foreground ${
                                                    copiedToken === session.token
                                                        ? 'bg-success'
                                                        : 'bg-primary hover:bg-primary/90'
                                                }`}
                                            >
                                                {copiedToken === session.token ? 'Copied!' : 'Join Link'}
                                            </button>
                                            <button
                                                onClick={() => generateAIReport(session.id)}
                                                disabled={generatingSummary}
                                                className="flex-1 px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer border border-primary text-primary bg-transparent hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                {generatingSummary ? 'Generating...' : 'AI Report'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Summaries Section */}
                {summaries.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6 tracking-tight">
                            Recent AI Insights
                        </h2>
                        <div className="flex flex-col gap-6">
                            {summaries.map((summary: Summary) => (
                                <div key={summary.id} className="p-8 bg-card rounded-2xl border border-border shadow-sm">
                                    <div className="mb-6">
                                        <div className="text-xs text-muted-foreground mb-2">
                                            Session ID: {summary.session_id} &bull; {new Date(summary.created_at).toLocaleString()}
                                        </div>
                                        <h3 className="text-lg font-bold text-primary mb-3">
                                            Executive Summary
                                        </h3>
                                        {(() => {
                                            try {
                                                const parsed = JSON.parse(summary.summary_text);
                                                if (parsed.summary) {
                                                    return (
                                                        <div className="flex flex-col gap-2">
                                                            <p className="text-foreground leading-relaxed">
                                                                <strong>Health:</strong> {parsed.summary.health}
                                                            </p>
                                                            <p className="text-foreground leading-relaxed">
                                                                <strong>Blocker:</strong> {parsed.summary.biggest_issue}
                                                            </p>
                                                            <p className="text-foreground leading-relaxed">
                                                                <strong>Stability:</strong> {parsed.summary.stability}
                                                            </p>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                                                        {summary.summary_text}
                                                    </p>
                                                );
                                            } catch {
                                                return (
                                                    <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                                                        {summary.summary_text}
                                                    </p>
                                                );
                                            }
                                        })()}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="bg-destructive/5 p-6 rounded-xl">
                                            <h4 className="text-base font-bold mb-4 text-destructive flex items-center gap-2">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                                </svg>
                                                Top Bugs
                                            </h4>
                                            <ul className="pl-5 text-muted-foreground m-0 flex flex-col gap-2">
                                                {summary.top_bugs.map((bug: any, i: number) => (
                                                    <li key={i}>
                                                        <strong className="text-foreground">{bug.bug}</strong>{' '}
                                                        <span className="text-xs opacity-70">[{bug.severity}]</span>
                                                        {bug.repro_steps && (
                                                            <div className="text-xs italic mt-0.5">Repro: {bug.repro_steps}</div>
                                                        )}
                                                    </li>
                                                ))}
                                                {summary.top_bugs.length === 0 && <li>No bugs reported.</li>}
                                            </ul>
                                        </div>
                                        <div className="bg-success/5 p-6 rounded-xl">
                                            <h4 className="text-base font-bold mb-4 text-success flex items-center gap-2">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                Action Items
                                            </h4>
                                            <ul className="pl-5 text-muted-foreground m-0 flex flex-col gap-2">
                                                {summary.action_items.map((item: any, i: number) => (
                                                    <li key={i}>
                                                        <strong className="text-foreground">{item.priority}:</strong>{' '}
                                                        {item.task || item.item}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
