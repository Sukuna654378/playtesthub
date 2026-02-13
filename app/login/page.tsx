'use client';

import Layout from '@/components/Layout';
import AuthSignIn from '@/components/AuthSignIn';

export default function LoginPage() {
    return (
        <Layout>
            <div className="min-h-[70vh] flex items-center justify-center py-8">
                <div className="w-full max-w-md p-8 bg-card rounded-2xl border border-border shadow-lg">
                    <h1 className="text-2xl font-extrabold text-card-foreground mb-6 text-center tracking-tight">
                        Login
                    </h1>
                    <AuthSignIn />
                </div>
            </div>
        </Layout>
    );
}
