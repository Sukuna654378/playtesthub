'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import { Gamepad2, Users, Brain, ChevronRight, CheckCircle2, Layers } from 'lucide-react';

export default function LandingPage() {
    const { user, loading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    return (
        <Layout>
            {/* Hero Section */}
            <section className="relative overflow-hidden pt-20 pb-24 lg:pt-32 lg:pb-40">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-linear-to-b from-indigo-50/50 to-transparent -z-10" />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold mb-8 border border-indigo-100">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                        </span>
                        Beta is now live
                    </div>
                    
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-8 leading-[1.1]">
                        Elevate Your Game With <br />
                        <span className="bg-linear-to-r from-indigo-600 via-violet-600 to-pink-600 bg-clip-text text-transparent">
                            AI Playtesting
                        </span>
                    </h1>
                    
                    <p className="max-w-2xl mx-auto text-xl text-slate-600 mb-12 leading-relaxed">
                        The centralized hub for game developers to collect feedback, 
                        track testing sessions, and extract actionable insights using state-of-the-art AI.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/auth" className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl hover:shadow-indigo-200/50 flex items-center justify-center gap-2 group">
                            Get Started Free
                            <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
                        </Link>
                        <a href="#features" className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center">
                            Explore Features
                        </a>
                    </div>

                    {/* App Preview Placeholder */}
                    <div className="mt-20 relative mx-auto max-w-5xl">
                        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                             <div className="rounded-xl overflow-hidden bg-slate-50 aspect-video flex items-center justify-center relative group">
                                <div className="absolute inset-0 bg-linear-to-tr from-indigo-500/10 via-transparent to-violet-500/10" />
                                <div className="text-slate-400 space-y-4 text-center p-8">
                                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6">
                                        <Gamepad2 size={32} className="text-indigo-600" />
                                    </div>
                                    <p className="text-lg font-medium text-slate-600">The Ultimate Developer Dashboard</p>
                                    <p className="text-sm max-w-sm mx-auto">Manage your projects, invites, and AI insights in one powerful interface.</p>
                                </div>
                             </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Built for Modern Game Labs</h2>
                        <p className="text-lg text-slate-600">Everything you need to ship better games, faster.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: Layers,
                                title: 'Project Management',
                                desc: 'Organize games and builds in one hub. Track versions and changelogs effortlessly.',
                                color: 'bg-indigo-600'
                            },
                            {
                                icon: Users,
                                title: 'Tester Invitations',
                                desc: 'Secure tokens for testers. Invite them with a single link and collect structured feedback.',
                                color: 'bg-violet-600'
                            },
                            {
                                icon: Brain,
                                title: 'AI-Powered Insights',
                                desc: 'Automated feedback summaries and bug identification powered by Mistral AI models.',
                                color: 'bg-pink-600'
                            }
                        ].map((feature, i) => (
                            <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
                                <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-box`}>
                                    <feature.icon className="text-white" size={28} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Social Proof/Stat Section */}
            <section className="py-24 bg-white border-y border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">Stop Guessing. <br /> Start Measuring.</h2>
                            <p className="text-lg text-slate-600 mb-8">
                                PlayTestHub gives you the tools to understand your players' behavior without manually sifting through hours of gameplay.
                            </p>
                            <ul className="space-y-4">
                                {[
                                    'Real-time feedback collection',
                                    'Automated bug report generation',
                                    'Multi-platform build tracking',
                                    'Secure invite-only sessions'
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                                        <CheckCircle2 className="text-indigo-600" size={20} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-4">
                                <div className="bg-slate-50 p-8 rounded-2xl">
                                    <p className="text-4xl font-black text-indigo-600 mb-1">100%</p>
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Automated</p>
                                </div>
                                <div className="bg-indigo-600 p-8 rounded-2xl text-white">
                                    <p className="text-4xl font-black mb-1">24/7</p>
                                    <p className="text-sm font-bold opacity-80 uppercase tracking-wider">Support</p>
                                </div>
                            </div>
                            <div className="pt-8 space-y-4">
                                <div className="bg-slate-900 p-8 rounded-2xl text-white">
                                    <p className="text-4xl font-black mb-1">10k+</p>
                                    <p className="text-sm font-bold opacity-80 uppercase tracking-wider">Sessions</p>
                                </div>
                                <div className="bg-slate-50 p-8 rounded-2xl">
                                    <p className="text-4xl font-black text-violet-600 mb-1">AI</p>
                                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Mistral Engine</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-indigo-600 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl shadow-indigo-200">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
                        
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-8 relative z-10">
                            Ready to transform your <br /> testing process?
                        </h2>
                        <Link href="/auth" className="inline-flex items-center px-8 py-4 bg-white text-indigo-600 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all shadow-lg relative z-10">
                            Create Your Account
                        </Link>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
