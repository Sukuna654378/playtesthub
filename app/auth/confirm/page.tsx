'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Layout from '@/components/Layout';

function ConfirmHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState('Verifying your account...');

    useEffect(() => {
        const handleConfirm = async () => {
            if (!searchParams) return;
            const token_hash = searchParams.get('token_hash');
            const type = searchParams.get('type') as any;
            const code = searchParams.get('code');

            if (code) {
                // PKCE flow
                const { error } = await supabase.auth.exchangeCodeForSession(code);
                if (error) {
                    setStatus('Error confirming account: ' + error.message);
                } else {
                    setStatus('Account confirmed! Redirecting...');
                    router.push('/dashboard');
                }
            } else if (token_hash && type) {
                // OTP/Magic link flow
                const { error } = await supabase.auth.verifyOtp({
                    token_hash,
                    type,
                });
                if (error) {
                    setStatus('Error confirming account: ' + error.message);
                } else {
                    setStatus('Account confirmed! Redirecting...');
                    router.push('/dashboard');
                }
            } else {
                setStatus('Invalid confirmation link.');
            }
        };

        handleConfirm();
    }, [searchParams, router]);

    return (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                {status}
            </h2>
            <div style={{ 
                margin: '0 auto',
                width: '40px',
                height: '40px',
                border: '4px solid #f3f3f3',
                borderTop: '4px solid #6366f1',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                opacity: status.includes('Verifying') ? 1 : 0
            }} />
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
