'use client';

import { useEffect, useState, Suspense, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Layout from '@/components/Layout';

function ConfirmHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState('Verifying your account...');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const triggered = useRef(false);

    useEffect(() => {
        const handleConfirm = async () => {
            if (!searchParams || triggered.current) return;
            
            const code = searchParams.get('code');
            const token_hash = searchParams.get('token_hash');
            const type = searchParams.get('type') as any;

            if (!code && !(token_hash && type)) {
                // Check if we are already logged in before failing
                const { data: { session } } = await supabase.auth.getSession();
                if (session) {
                    setStatus('Already signed in! Redirecting...');
                    router.push('/dashboard');
                } else {
                    setStatus('Invalid confirmation link.');
                }
                return;
            }

            triggered.current = true;
            setIsProcessing(true);
            try {
                if (code) {
                    console.log('Exchanging code for session...');
                    const { error } = await supabase.auth.exchangeCodeForSession(code);
                    if (error) {
                        // If session already exists, ignore error and proceed
                        const { data: { session } } = await supabase.auth.getSession();
                        if (!session) throw error;
                    }
                } else if (token_hash && type) {
                    console.log('Verifying OTP...');
                    const { error } = await supabase.auth.verifyOtp({ token_hash, type });
                    if (error) throw error;
                }

                setStatus('Success! Redirecting you...');
                setTimeout(() => {
                    router.push('/dashboard');
                    router.refresh();
                }, 800);
            } catch (err: any) {
                console.error('Auth confirmation error:', err);
                setError(err.message);
                setStatus('Authentication failed.');
            } finally {
                setIsProcessing(false);
            }
        };

        handleConfirm();
    }, [searchParams, router]);

    return (
        <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
            <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#1e293b', marginBottom: '1.5rem', letterSpacing: '-0.025em' }}>
                    {status}
                </h2>
                
                {error && (
                    <div style={{ padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '1rem', color: '#b91c1c', marginBottom: '2rem', fontSize: '0.875rem', fontWeight: '500' }}>
                        {error}
                        <br />
                        <button 
                            onClick={() => window.location.href = '/auth'}
                            style={{ marginTop: '1rem', border: 'none', background: 'none', color: '#6366f1', fontWeight: 'bold', textDecoration: 'underline', cursor: 'pointer' }}
                        >
                            Try signing in again
                        </button>
                    </div>
                )}

                {!error && isProcessing && (
                    <div style={{ 
                        margin: '2rem auto',
                        width: '48px',
                        height: '48px',
                        border: '4px solid #f1f5f9',
                        borderTop: '4px solid #6366f1',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                    }} />
                )}

                {status.includes('Success') && (
                    <div style={{ marginTop: '2rem' }}>
                         <button 
                            onClick={() => router.push('/dashboard')}
                            style={{ padding: '0.75rem 1.5rem', backgroundColor: '#6366f1', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        >
                            Go to Dashboard now
                        </button>
                    </div>
                )}
            </div>
            <style jsx>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}

export default function ConfirmPage() {
    return (
        <Layout>
            <Suspense fallback={<div style={{ textAlign: 'center', padding: '4rem' }}>Loading verification handler...</div>}>
                <ConfirmHandler />
            </Suspense>
        </Layout>
    );
}
