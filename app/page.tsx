'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';

export default function LandingPage() {
    const { user, loading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    return (
        <Layout>
            <div style={{ 
                textAlign: 'center', 
                padding: '6rem 2rem',
                minHeight: '80vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                background: 'radial-gradient(circle at top, rgba(102, 126, 234, 0.05) 0%, transparent 50%)'
            }}>
                <h1 style={{
                    fontSize: 'clamp(2.5rem, 8vw, 4.5rem)',
                    fontWeight: '800',
                    lineHeight: '1.1',
                    marginBottom: '1.5rem',
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    letterSpacing: '-0.02em'
                }}>
                    Elevate Your Game <br /> With AI Playtesting
                </h1>

                <p style={{
                    fontSize: '1.25rem',
                    color: '#4b5563',
                    marginBottom: '3.5rem',
                    maxWidth: '700px',
                    lineHeight: '1.6',
                    fontWeight: '400'
                }}>
                    The centralized hub for game developers to collect feedback, 
                    track testing sessions, and extract actionable insights using Deepseek R1.
                </p>

                <div style={{
                    display: 'flex',
                    gap: '1.5rem',
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                }}>
                    <Link
                        href="/auth"
                        style={{
                            background: '#1f2937',
                            color: 'white',
                            padding: '1.25rem 2.5rem',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            display: 'inline-block'
                        }}
                        onMouseOver={(e) => {
                            e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                            e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
                        }}
                    >
                        Get Started Free
                    </Link>

                    <a
                        href="#features"
                        style={{
                            background: 'rgba(255, 255, 255, 0.8)',
                            backdropFilter: 'blur(8px)',
                            color: '#374151',
                            border: '1px solid #e5e7eb',
                            padding: '1.25rem 2.5rem',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            display: 'inline-block'
                        }}
                        onMouseOver={(e) => {
                            e.currentTarget.style.background = 'white';
                            e.currentTarget.style.borderColor = '#d1d5db';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)';
                            e.currentTarget.style.borderColor = '#e5e7eb';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        Explore Features
                    </a>
                </div>

                <div id="features" style={{ marginTop: '8rem', width: '100%' }}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '2.5rem',
                        textAlign: 'left'
                    }}>
                        {[
                            {
                                icon: '🎮',
                                title: 'Project Management',
                                desc: 'Organize games and builds in one hub. Track versions effortlessly.',
                                gradient: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)'
                            },
                            {
                                icon: '👥',
                                title: 'Tester Invitations',
                                desc: 'Secure tokens for testers. Join and provide feedback instantly.',
                                gradient: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)'
                            },
                            {
                                icon: '🤖',
                                title: 'Deepseek AI Insights',
                                desc: 'Automated feedback summaries and bug identification powered by Deepseek R1.',
                                gradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)'
                            }
                        ].map((feature, i) => (
                            <div key={i} style={{
                                padding: '2.5rem',
                                background: 'white',
                                borderRadius: '24px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                                border: '1px solid #f3f4f6',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'translateY(-8px)';
                                e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)';
                            }}>
                                <div style={{ 
                                    fontSize: '2rem', 
                                    marginBottom: '1.5rem',
                                    width: '60px',
                                    height: '60px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '16px',
                                    background: feature.gradient,
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                                }}>
                                    {feature.icon}
                                </div>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#111827' }}>
                                    {feature.title}
                                </h3>
                                <p style={{ color: '#6b7280', fontSize: '1.05rem', lineHeight: '1.6' }}>
                                    {feature.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
