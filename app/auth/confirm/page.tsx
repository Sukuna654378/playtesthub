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
                const { error } = await supabase.auth.exchangeCodeForSession(code);
                if (error) {
                    setStatus('Error confirming account: ' + error.message);
                } else {
                    setStatus('Account confirmed! Redirecting...');
                    router.push('/dashboard');
                }
            } else if (token_hash && type) {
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
        <div className="text-center py-16 px-8">
            <h2 className="text-xl font-bold text-foreground mb-6">
                {status}
            </h2>
            {status.includes('Verifying') && (
                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
            )}
        </div>
    );
}

export default function ConfirmPage() {
    return (
        <Layout>
            <Suspense fallback={
                <div className="text-center py-16 text-muted-foreground">
                    Loading verification handler...
                </div>
            }>
                <ConfirmHandler />
            </Suspense>
        </Layout>
    );
}
