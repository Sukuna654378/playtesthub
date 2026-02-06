'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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
                // Don't alert here as it might be a temporary error during navigation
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
                // Refresh project to update sessions since CASCADE might have deleted some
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
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <p style={{ fontSize: '1.25rem', color: '#6c757d' }}>Loading...</p>
                </div>
            </Layout>
        );
    }

    if (!user || !project) {
        return (
            <Layout>
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <p style={{ fontSize: '1.25rem', color: '#6c757d' }}>Project not found</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div style={{ padding: '2rem 0' }}>
                <div style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', color: '#111827' }}>
                            {project.title}
                        </h1>
                        <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>
                            {project.description || 'No description provided.'}
                        </p>
                    </div>
                    <button
                        onClick={deleteProject}
                        style={{
                            background: '#fee2e2',
                            color: '#ef4444',
                            border: 'none',
                            padding: '0.6rem 1.2rem',
                            borderRadius: '10px',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        🗑️ Delete Project
                    </button>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                    gap: '2.5rem',
                    marginBottom: '4rem'
                }}>
                    {/* Builds Section */}
                    <div style={{
                        padding: '2rem',
                        background: 'white',
                        borderRadius: '24px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                        border: '1px solid #f3f4f6'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#111827' }}>
                                Builds
                            </h2>
                            <button
                                onClick={() => setShowBuildForm(!showBuildForm)}
                                style={{
                                    background: '#f3f4f6',
                                    color: '#374151',
                                    border: 'none',
                                    padding: '0.4rem 0.8rem',
                                    borderRadius: '8px',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                {showBuildForm ? 'Cancel' : '+ Add Build'}
                            </button>
                        </div>

                        {showBuildForm && (
                            <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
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
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                                <p>No builds yet.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {builds.map((build: Build) => (
                                    <div key={build.id} style={{
                                        padding: '1.25rem',
                                        border: '1px solid #f3f4f6',
                                        borderRadius: '16px',
                                        background: '#fff',
                                        transition: 'all 0.2s'
                                    }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <h3 style={{ fontWeight: '700', color: '#111827' }}>{build.version}</h3>
                                                <button 
                                                    onClick={() => deleteBuild(build.id)}
                                                    style={{
                                                        background: 'transparent',
                                                        border: 'none',
                                                        color: '#ef4444',
                                                        cursor: 'pointer',
                                                        fontSize: '0.9rem',
                                                        opacity: 0.5,
                                                        padding: '2px'
                                                    }}
                                                    title="Delete Build"
                                                    onMouseOver={(e: any) => e.currentTarget.style.opacity = '1'}
                                                    onMouseOut={(e: any) => e.currentTarget.style.opacity = '0.5'}
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                            <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                                                {new Date(build.created_at).toLocaleDateString()}
                                            </span>
                                        {build.notes && (
                                            <p style={{ fontSize: '0.875rem', color: '#4b5563', marginTop: '0.5rem' }}>
                                                {build.notes}
                                            </p>
                                        )}
                                        {build.download_url && (
                                            <a 
                                                href={build.download_url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                style={{ 
                                                    display: 'inline-block', 
                                                    marginTop: '0.75rem', 
                                                    fontSize: '0.85rem', 
                                                    color: '#6366f1',
                                                    textDecoration: 'none',
                                                    fontWeight: '600'
                                                }}
                                            >
                                                📥 Download Build
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Test Sessions Section */}
                    <div style={{
                        padding: '2rem',
                        background: 'white',
                        borderRadius: '24px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                        border: '1px solid #f3f4f6'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '1.5rem'
                        }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#111827' }}>
                                Test Sessions
                            </h2>
                            <button
                                onClick={() => setShowSessionForm(!showSessionForm)}
                                style={{
                                    background: '#111827',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.4rem 0.8rem',
                                    borderRadius: '8px',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                {showSessionForm ? 'Cancel' : '+ New Session'}
                            </button>
                        </div>

                        {showSessionForm && (
                            <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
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
                            <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>No test sessions yet.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {sessions.map((session: Session) => (
                                    <div
                                        key={session.id}
                                        style={{
                                            padding: '1.25rem',
                                            border: '1px solid #f3f4f6',
                                            borderRadius: '16px',
                                            position: 'relative'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div>
                                                <h3 style={{ fontWeight: '700', color: '#111827', marginBottom: '0.25rem' }}>
                                                    {session.title}
                                                </h3>
                                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
                                                    <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                                                        Created: {new Date(session.created_at).toLocaleDateString()}
                                                    </span>
                                                    {session.build_id && (
                                                        <span style={{
                                                            fontSize: '0.7rem',
                                                            background: '#f3f4f6',
                                                            color: '#374151',
                                                            padding: '0.1rem 0.4rem',
                                                            borderRadius: '4px',
                                                            fontWeight: '600'
                                                        }}>
                                                            📦 {builds.find(b => b.id === session.build_id)?.version || 'Linked Build'}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => deleteSession(session.id)}
                                                style={{
                                                    background: 'transparent',
                                                    color: '#ef4444',
                                                    border: 'none',
                                                    padding: '0.25rem',
                                                    cursor: 'pointer',
                                                    fontSize: '1.1rem',
                                                    opacity: 0.6
                                                }}
                                                title="Delete Session"
                                                onMouseOver={(e: any) => e.currentTarget.style.opacity = '1'}
                                                onMouseOut={(e: any) => e.currentTarget.style.opacity = '0.6'}
                                            >
                                                🗑️
                                            </button>
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => copyToken(session.token)}
                                                style={{
                                                    background: copiedToken === session.token ? '#10b981' : '#6366f1',
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '8px',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    flex: 1,
                                                    transition: 'all 0.2s'
                                                }}
                                            >
                                                {copiedToken === session.token ? '✓ Copied!' : '🔗 Join Link'}
                                            </button>
                                            <button
                                                onClick={() => generateAIReport(session.id)}
                                                disabled={generatingSummary}
                                                style={{
                                                    background: 'white',
                                                    color: '#6366f1',
                                                    border: '1px solid #6366f1',
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '8px',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '600',
                                                    cursor: generatingSummary ? 'not-allowed' : 'pointer',
                                                    flex: 1,
                                                    transition: 'all 0.2s',
                                                    opacity: generatingSummary ? 0.6 : 1
                                                }}
                                            >
                                                {generatingSummary ? '⏳...' : '🤖 AI Report'}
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
                    <div style={{ marginTop: '4rem' }}>
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '1.5rem', color: '#111827' }}>
                            Recent AI Insights
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {summaries.map((summary: Summary) => (
                                <div key={summary.id} style={{
                                    padding: '2.5rem',
                                    background: 'white',
                                    borderRadius: '24px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                    border: '1px solid #f3f4f6'
                                }}>
                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.5rem' }}>
                                            Session ID: {summary.session_id} • {new Date(summary.created_at).toLocaleString()}
                                        </div>
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: '#6366f1' }}>
                                            Executive Summary
                                        </h3>
                                        {(() => {
                                            try {
                                                const parsed = JSON.parse(summary.summary_text);
                                                if (parsed.summary) {
                                                    return (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                            <p style={{ color: '#374151', lineHeight: '1.6', fontSize: '1.05rem' }}>
                                                                <strong>Health:</strong> {parsed.summary.health}
                                                            </p>
                                                            <p style={{ color: '#374151', lineHeight: '1.6', fontSize: '1.05rem' }}>
                                                                <strong>Blocker:</strong> {parsed.summary.biggest_issue}
                                                            </p>
                                                            <p style={{ color: '#374151', lineHeight: '1.6', fontSize: '1.05rem' }}>
                                                                <strong>Stability:</strong> {parsed.summary.stability}
                                                            </p>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <p style={{ color: '#374151', lineHeight: '1.6', whiteSpace: 'pre-wrap', fontSize: '1.05rem' }}>
                                                        {summary.summary_text}
                                                    </p>
                                                );
                                            } catch (e) {
                                                return (
                                                    <p style={{ color: '#374151', lineHeight: '1.6', whiteSpace: 'pre-wrap', fontSize: '1.05rem' }}>
                                                        {summary.summary_text}
                                                    </p>
                                                );
                                            }
                                        })()}
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                                        <div style={{ background: '#fef2f2', padding: '1.5rem', borderRadius: '16px' }}>
                                            <h4 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                🚩 Top Bugs
                                            </h4>
                                            <ul style={{ paddingLeft: '1.25rem', color: '#4b5563', margin: 0 }}>
                                                {summary.top_bugs.map((bug: any, i: number) => (
                                                    <li key={i} style={{ marginBottom: '0.5rem' }}>
                                                        <strong>{bug.bug}</strong> <span style={{fontSize: '0.8rem', opacity: 0.8}}>[{bug.severity}]</span>
                                                        {bug.repro_steps && <div style={{fontSize: '0.8rem', fontStyle: 'italic', marginTop: '0.2rem'}}>Repro: {bug.repro_steps}</div>}
                                                    </li>
                                                ))}
                                                {summary.top_bugs.length === 0 && <li>No bugs reported.</li>}
                                            </ul>
                                        </div>
                                        <div style={{ background: '#f0fdf4', padding: '1.5rem', borderRadius: '16px' }}>
                                            <h4 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                ✅ Action Items
                                            </h4>
                                            <ul style={{ paddingLeft: '1.25rem', color: '#4b5563', margin: 0 }}>
                                                {summary.action_items.map((item: any, i: number) => (
                                                    <li key={i} style={{ marginBottom: '0.5rem' }}>
                                                        <strong>{item.priority}:</strong> {item.task || item.item}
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
