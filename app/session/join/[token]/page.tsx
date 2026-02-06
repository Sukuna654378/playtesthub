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
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <p style={{ fontSize: '1.25rem', color: '#6c757d' }}>Loading session...</p>
                </div>
            </Layout>
        );
    }

    if (error || !session) {
        return (
            <Layout>
                <div style={{
                    textAlign: 'center',
                    padding: '4rem',
                    maxWidth: '600px',
                    margin: '0 auto'
                }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem', color: '#c00' }}>
                        Invalid Session
                    </h1>
                    <p style={{ fontSize: '1.125rem', color: '#6c757d' }}>
                        {error || 'This session link is invalid or has expired.'}
                    </p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
                <div style={{
                    padding: '2rem',
                    background: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    marginBottom: '2rem'
                }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                        {session.title}
                    </h1>

                    <p style={{ fontSize: '1.125rem', color: '#6c757d', marginBottom: '1.5rem' }}>
                        Welcome to this playtest session! Please download the game, play it, and share your feedback below.
                    </p>

                    {session.start_time && (
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Session Period:</strong>
                            <p style={{ color: '#6c757d' }}>
                                {new Date(session.start_time).toLocaleDateString()}
                                {session.end_time && ` - ${new Date(session.end_time).toLocaleDateString()}`}
                            </p>
                        </div>
                    )}

                    <div style={{
                        padding: '1.5rem',
                        background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                        borderRadius: '24px',
                        border: '1px solid #667eea30',
                        marginTop: '1.5rem'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '0.75rem', color: '#111827' }}>
                            📥 Download Game Build
                        </h3>
                        
                        {session.builds ? (
                            <>
                                <div style={{ marginBottom: '1.25rem' }}>
                                    <p style={{ fontWeight: '700', color: '#4f46e5', marginBottom: '0.25rem' }}>
                                        Version: {session.builds.version}
                                    </p>
                                    {session.builds.notes && (
                                        <p style={{ fontSize: '0.875rem', color: '#4b5563', fontStyle: 'italic' }}>
                                            "{session.builds.notes}"
                                        </p>
                                    )}
                                </div>
                                <a
                                    href={session.builds.download_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: 'inline-block',
                                        background: '#111827',
                                        color: 'white',
                                        textDecoration: 'none',
                                        padding: '0.875rem 2rem',
                                        borderRadius: '12px',
                                        fontSize: '1rem',
                                        fontWeight: '600',
                                        transition: 'transform 0.2s',
                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                >
                                    Download Now
                                </a>
                            </>
                        ) : (
                            <>
                                <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.875rem' }}>
                                    No build has been linked to this session by the developer yet.
                                </p>
                                <button
                                    disabled
                                    style={{
                                        background: '#f3f4f6',
                                        color: '#9ca3af',
                                        border: 'none',
                                        padding: '0.75rem 1.5rem',
                                        borderRadius: '12px',
                                        fontSize: '1rem',
                                        fontWeight: '600',
                                        cursor: 'not-allowed'
                                    }}
                                >
                                    No Build Available
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div style={{
                    padding: '2rem',
                    background: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
                        Submit Your Feedback
                    </h2>

                    <FeedbackForm
                        sessionToken={token}
                        onSuccess={() => {
                            // Optionally show a success message or redirect
                        }}
                    />
                </div>
            </div>
        </Layout>
    );
}
