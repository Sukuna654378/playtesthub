'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';

const features = [
    {
        icon: (
            <svg className="w-6 h-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
        ),
        title: 'Project Management',
        desc: 'Organize games and builds in one hub. Track versions effortlessly.',
    },
    {
        icon: (
            <svg className="w-6 h-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
        ),
        title: 'Tester Invitations',
        desc: 'Secure tokens for testers. Join and provide feedback instantly.',
    },
    {
        icon: (
            <svg className="w-6 h-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
        ),
        title: 'Phi-3 AI Insights',
        desc: 'Automated feedback summaries and bug identification powered by Phi-3 Mini.',
    },
];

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
            <div className="flex flex-col items-center justify-center min-h-[80vh] py-24 px-4 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-8">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    AI-Powered Playtesting
                </div>

                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 text-balance text-foreground">
                    Elevate Your Game
                    <br />
                    <span className="text-primary">With AI Playtesting</span>
                </h1>

                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed">
                    The centralized hub for game developers to collect feedback,
                    track testing sessions, and extract actionable insights using Phi-3 Mini.
                </p>

                <div className="flex flex-wrap justify-center gap-4">
                    <Link
                        href="/auth"
                        className="bg-foreground text-background px-8 py-4 rounded-xl text-lg font-semibold shadow-lg hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
                    >
                        Get Started Free
                    </Link>
                    <a
                        href="#features"
                        className="bg-card text-foreground border border-border px-8 py-4 rounded-xl text-lg font-semibold hover:bg-secondary hover:-translate-y-0.5 transition-all duration-300"
                    >
                        Explore Features
                    </a>
                </div>

                <div id="features" className="mt-32 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {features.map((feature, i) => (
                            <div
                                key={i}
                                className="group p-8 bg-card rounded-2xl border border-border hover:border-primary/30 shadow-sm hover:shadow-lg hover:-translate-y-2 transition-all duration-300"
                            >
                                <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20 mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-card-foreground mb-3">
                                    {feature.title}
                                </h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    {feature.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
