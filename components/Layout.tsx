'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { useUser } from '@/lib/hooks/useUser';
import supabase from '@/lib/supabaseClient';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const { user } = useUser();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.href = '/';
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            flexDirection: 'column',
            backgroundColor: '#f9fafb',
            color: '#111827',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
        }}>
            <header style={{
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(12px)',
                borderBottom: '1px solid #e5e7eb',
                position: 'sticky',
                top: 0,
                zIndex: 50,
                padding: '1rem 2rem',
            }}>
                <nav style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    maxWidth: '1200px',
                    margin: '0 auto'
                }}>
                    <Link href="/" style={{
                        fontSize: '1.5rem',
                        fontWeight: '800',
                        textDecoration: 'none',
                        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}>
                        PlayTestHub
                    </Link>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                        {user ? (
                            <>
                                <Link href="/dashboard" style={{ 
                                    color: '#4b5563', 
                                    textDecoration: 'none',
                                    fontWeight: '500',
                                    fontSize: '0.95rem'
                                }}>
                                    Dashboard
                                </Link>
                                <button
                                    onClick={handleSignOut}
                                    style={{
                                        background: '#f3f4f6',
                                        color: '#374151',
                                        border: 'none',
                                        padding: '0.6rem 1.25rem',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = '#e5e7eb'}
                                    onMouseOut={(e) => e.currentTarget.style.background = '#f3f4f6'}
                                >
                                    Sign Out
                                </button>
                            </>
                        ) : (
                            <Link href="/auth" style={{ 
                                color: '#6366f1', 
                                textDecoration: 'none',
                                fontWeight: '600',
                                fontSize: '0.95rem'
                            }}>
                                Sign In
                            </Link>
                        )}
                    </div>
                </nav>
            </header>

            <main style={{ flex: 1, padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
                {children}
            </main>

            <footer style={{
                background: 'white',
                padding: '3rem 2rem',
                textAlign: 'center',
                color: '#6b7280',
                borderTop: '1px solid #e5e7eb',
                fontSize: '0.95rem'
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <p style={{ fontWeight: '500', marginBottom: '0.5rem' }}>&copy; 2026 PlayTestHub</p>
                    <p>Built for developers. Powered by Deepseek R1.</p>
                </div>
            </footer>
        </div>
    );
}
