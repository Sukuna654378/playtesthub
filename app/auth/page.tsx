'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import AuthSignIn from '@/components/AuthSignIn';
import AuthSignUp from '@/components/AuthSignUp';

export default function AuthPage() {
    const [isSignIn, setIsSignIn] = useState(true);

    return (
        <Layout>
            <div className="min-h-[80vh] flex items-center justify-center py-8 px-4 relative overflow-hidden">
                <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-ring/10 rounded-full blur-3xl" />

                <div className="relative w-full max-w-md bg-card/80 backdrop-blur-2xl rounded-2xl border border-border shadow-2xl p-10 z-10">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/10 rounded-2xl mb-6">
                            <svg className="w-7 h-7 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-extrabold text-card-foreground tracking-tight mb-1">
                            {isSignIn ? 'Welcome Back' : 'Join PlayTestHub'}
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            {isSignIn
                                ? 'Sign in to manage your game playtests'
                                : 'Start collecting actionable AI-powered feedback'}
                        </p>
                    </div>

                    {isSignIn ? <AuthSignIn /> : <AuthSignUp />}

                    <div className="mt-8 text-center pt-6 border-t border-border">
                        <p className="text-muted-foreground text-sm mb-1">
                            {isSignIn ? "New to the platform?" : "Already have an account?"}
                        </p>
                        <button
                            onClick={() => setIsSignIn(!isSignIn)}
                            className="bg-transparent border-none text-primary font-bold cursor-pointer text-sm hover:text-primary/80 transition-colors"
                        >
                            {isSignIn ? 'Create an account' : 'Sign in to existing account'}
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
