'use client';

import Layout from '@/components/Layout';
import AuthSignIn from '@/components/AuthSignIn';
import { Gamepad2, Sparkles } from 'lucide-react';

export default function LoginPage() {
    return (
        <Layout>
            <div className="min-h-[80vh] flex items-center justify-center p-4 relative overflow-hidden">
                {/* Decoration */}
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px]" />
                <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/5 rounded-full blur-[80px]" />
                
                <div className="relative w-full max-w-md z-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="text-center space-y-6">
                        <div className="w-24 h-24 bg-transparent rounded-3xl flex items-center justify-center mx-auto relative group">
                            <img src="/icon.png" alt="PlayTestHub Logo" className="w-full h-full object-contain relative z-10 drop-shadow-xl" />
                            <div className="absolute top-2 right-0 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white border-2 border-white dark:border-slate-900">
                              <Sparkles size={12} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Login</h1>
                            <p className="text-slate-500 dark:text-slate-400 font-medium">Welcome back to the playtesting hub</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none">
                        <AuthSignIn />
                    </div>
                </div>
            </div>
        </Layout>
    );
}
