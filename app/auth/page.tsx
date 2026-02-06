'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import AuthSignIn from '@/components/AuthSignIn';
import AuthSignUp from '@/components/AuthSignUp';

export default function AuthPage() {
    const [isSignIn, setIsSignIn] = useState(true);

    return (
        <Layout>
            <div style={{
                minHeight: '80vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem 1rem',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Dynamic Background Elements */}
                <div style={{
                    position: 'absolute',
                    top: '-10%',
                    right: '-5%',
                    width: '400px',
                    height: '400px',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
                    borderRadius: '50%',
                    filter: 'blur(60px)',
                    zIndex: 0
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '-10%',
                    left: '-5%',
                    width: '400px',
                    height: '400px',
                    background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 70%)',
                    borderRadius: '50%',
                    filter: 'blur(60px)',
                    zIndex: 0
                }} />

                <div style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '440px',
                    background: 'rgba(255, 255, 255, 0.7)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    borderRadius: '24px',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
                    padding: '3rem 2.5rem',
                    zIndex: 10
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '56px',
                            height: '56px',
                            background: 'white',
                            borderRadius: '16px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)',
                            marginBottom: '1.5rem',
                            fontSize: '1.5rem'
                        }}>
                            🎮
                        </div>
                        <h1 style={{
                            fontSize: '1.875rem',
                            fontWeight: '800',
                            color: '#111827',
                            marginBottom: '0.5rem',
                            letterSpacing: '-0.025em'
                        }}>
                            {isSignIn ? 'Welcome Back' : 'Join PlayTestHub'}
                        </h1>
                        <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
                            {isSignIn 
                                ? 'Sign in to manage your game playtests' 
                                : 'Start collecting actionable AI-powered feedback'}
                        </p>
                    </div>

                    {isSignIn ? <AuthSignIn /> : <AuthSignUp />}

                    <div style={{ 
                        marginTop: '2rem', 
                        textAlign: 'center', 
                        paddingTop: '2rem',
                        borderTop: '1px solid rgba(0,0,0,0.05)'
                    }}>
                        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                            {isSignIn ? "New to the platform?" : "Already have an account?"}
                        </p>
                        <button 
                            onClick={() => setIsSignIn(!isSignIn)}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#6366f1',
                                fontWeight: '700',
                                cursor: 'pointer',
                                fontSize: '0.95rem',
                                transition: 'color 0.2s ease'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.color = '#4f46e5'}
                            onMouseOut={(e) => e.currentTarget.style.color = '#6366f1'}
                        >
                            {isSignIn ? 'Create an account' : 'Sign in to existing account'}
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
