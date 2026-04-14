'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import AuthSignIn from '@/components/AuthSignIn';
import AuthSignUp from '@/components/AuthSignUp';
import { Gamepad2, Sparkles, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AuthPage() {
    const [isSignIn, setIsSignIn] = useState(true);

    return (
        <Layout>
            <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 relative overflow-hidden">
                {/* Dynamic Background Elements */}
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] animate-pulse delay-700" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[120px]" />

                <div className="relative w-full max-w-[480px] z-10">
                    <div className="glass-card dark:bg-slate-900/80 p-8 md:p-12 border border-white/40 dark:border-slate-800 shadow-2xl flex flex-col items-center">
                        {/* Logo / Icon */}
                        <div className="w-24 h-24 bg-transparent rounded-3xl flex items-center justify-center mb-8 rotate-3 hover:rotate-0 transition-transform duration-500 relative group">
                            <div className="absolute inset-0 bg-indigo-500/5 rounded-3xl scale-0 group-hover:scale-100 transition-transform duration-500" />
                            <img src="/icon.png" alt="PlayTestHub Logo" className="w-full h-full object-contain relative z-10 drop-shadow-xl" />
                            <div className="absolute top-2 right-0 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white border-4 border-white dark:border-slate-900">
                              <Sparkles size={12} />
                            </div>
                        </div>

                        {/* Title & Description */}
                        <div className="text-center space-y-3 mb-10 w-full">
                            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                                {isSignIn ? 'Welcome Back' : 'Start Testing'}
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">
                                {isSignIn 
                                    ? 'Continue your game development journey' 
                                    : 'Get AI-powered insights for your game builds'}
                            </p>
                        </div>

                        {/* Auth Forms */}
                        <div className="w-full min-h-[340px] flex flex-col">
                          {isSignIn ? <AuthSignIn /> : <AuthSignUp />}
                        </div>

                        {/* Footer / Toggle */}
                        <div className="mt-10 pt-8 border-t border-slate-100 w-full text-center">
                            <div className="flex flex-col gap-3">
                              <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">
                                  {isSignIn ? "New to the platform?" : "Already a member?"}
                              </p>
                              <button 
                                  onClick={() => setIsSignIn(!isSignIn)}
                                  className="text-indigo-600 font-black text-lg hover:text-indigo-700 transition-all flex items-center justify-center gap-2 group"
                              >
                                  {isSignIn ? 'Create an account' : 'Sign in to existing account'}
                                  <div className="w-6 h-6 bg-indigo-50 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform">
                                    <span className="text-xs">→</span>
                                  </div>
                              </button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Security Badge */}
                    <div className="flex items-center justify-center gap-2 mt-8 text-slate-400 font-bold text-xs uppercase tracking-widest">
                      <ShieldCheck size={14} className="text-indigo-400" />
                      Secure 256-bit encryption
                    </div>
                </div>
            </div>
        </Layout>
    );
}
