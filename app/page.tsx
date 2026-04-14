'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import AuthSignIn from '@/components/AuthSignIn';
import AuthSignUp from '@/components/AuthSignUp';

export default function LandingPage() {
    const { user, loading } = useUser();
    const router = useRouter();
    const [isLogin, setIsLogin] = useState(true);

    useEffect(() => {
        if (!loading && user) {
            // Role-based redirection is handled within Layout or here
            if (user.role === 'admin' || user.role === 'super_admin') {
                router.push('/admin');
            } else if (user.role === 'tester') {
                router.push('/tester');
            } else if (user.role === 'visitor') {
                router.push('/visitor');
            } else {
                router.push('/dashboard');
            }
        }
    }, [user, loading, router]);

    return (
        <Layout>
            <section className="relative overflow-hidden min-h-[calc(100vh-64px)] flex items-center justify-center pt-8 pb-20">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-linear-to-b from-indigo-50/50 dark:from-indigo-950/20 to-transparent -z-10" />
                
                <div className="max-w-md w-full mx-auto px-4 sm:px-6 z-10">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 text-sm font-semibold mb-8 border border-indigo-100 dark:border-indigo-800/50">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                            </span>
                            Sign in to PlayTestHub
                        </div>
                        <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 p-2 overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 transition-transform hover:scale-105">
                            <img src="/icon.png" alt="PlayTestHub Logo" className="w-full h-full object-contain" />
                        </div>
                        
                        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4 leading-[1.1]">
                            {isLogin ? 'Welcome Back' : 'Create an Account'}
                        </h1>
                        <p className="text-lg text-slate-600 dark:text-slate-400">
                            {isLogin ? 'The centralized hub for game developers and testers.' : 'Join the growing community of playtesters and developers.'}
                        </p>
                    </div>

                    <div className="bg-white dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl shadow-indigo-100 dark:shadow-none">
                        {isLogin ? <AuthSignIn /> : <AuthSignUp />}
                        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <button onClick={() => setIsLogin(!isLogin)} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                                {isLogin ? 'Sign up' : 'Sign in'}
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
