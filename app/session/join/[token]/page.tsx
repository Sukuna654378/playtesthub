'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import FeedbackForm from '@/components/FeedbackForm';

interface Session {
    id: string;
    title: string;
    project_id: string;
    start_time: string | null;
    end_time: string | null;
}

export default function SessionJoinPage({ params }: { params: { token: string } }) {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (params.token) {
            fetchSession();
        }
    }, [params.token]);

    const fetchSession = async () => {
        try {
            // In a real app, you'd have an API endpoint to validate token and get session
            // For now, this is a placeholder that simulates the API call
            setLoading(false);
            // Mock session data - replace with actual API call
            setSession({
                id: 'mock-id',
                title: 'Test Session',
                project_id: 'mock-project',
                start_time: null,
                end_time: null,
            });
        } catch (err: any) {
            setError('Invalid or expired session link');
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
                        borderRadius: '8px',
                        border: '1px solid #667eea30',
                        marginTop: '1.5rem'
                    }}>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                            📥 Download Game Build
                        </h3>
                        <p style={{ color: '#6c757d', marginBottom: '1rem', fontSize: '0.875rem' }}>
                            Download link will be available here once a build is uploaded.
                        </p>
                        <button
                            disabled
                            style={{
                                background: '#ccc',
                                color: '#666',
                                border: 'none',
                                padding: '0.75rem 1.5rem',
                                borderRadius: '4px',
                                fontSize: '1rem',
                                fontWeight: '500',
                                cursor: 'not-allowed'
                            }}
                        >
                            No Build Available
                        </button>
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
                        sessionToken={params.token}
                        onSuccess={() => {
                            // Optionally show a success message or redirect
                        }}
                    />
                </div>
            </div>
        </Layout>
    );
}
