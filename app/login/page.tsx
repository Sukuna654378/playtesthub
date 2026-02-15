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
                        <div className="w-20 h-20 bg-white rounded-3xl shadow-xl shadow-indigo-100 flex items-center justify-center mx-auto border border-slate-50 relative group">
                            <Gamepad2 size={40} className="text-indigo-600 relative z-10" />
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white border-2 border-white">
                              <Sparkles size={10} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Login</h1>
                            <p className="text-slate-500 font-medium">Welcome back to the playtesting hub</p>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-2xl shadow-slate-200/50">
                        <AuthSignIn />
                    </div>
                </div>
            </div>
        </Layout>
    );
}
