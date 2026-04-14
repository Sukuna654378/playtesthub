'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import {
    ShieldCheck, Code, Gamepad2, Loader2, AlertCircle,
    Zap, BarChart3, Users, ArrowRight, MessageSquare, Package, Star,
    X, ChevronRight, CheckCircle2, RefreshCw
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

type ApplyRole = 'developer' | 'tester' | null;

interface DevForm {
    fullName: string;
    portfolio: string;
    engine: string;
    yearsExp: string;
    projectDesc: string;
}

interface TesterForm {
    fullName: string;
    gamingYears: string;
    platforms: string;
    hoursPerWeek: string;
    motivation: string;
    experience: string;
}

export default function VisitorPage() {
    const { user, loading, refreshUser } = useUser();
    const router = useRouter();
    const [pendingRequest, setPendingRequest] = useState<any>(null);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [applyingFor, setApplyingFor] = useState<ApplyRole>(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const [devForm, setDevForm] = useState<DevForm>({
        fullName: '', portfolio: '', engine: 'Unity', yearsExp: '', projectDesc: ''
    });
    const [testerForm, setTesterForm] = useState<TesterForm>({
        fullName: '', gamingYears: '', platforms: '', hoursPerWeek: '', motivation: '', experience: ''
    });

    useEffect(() => {
        if (!loading && user) {
            // If the role has been updated to dev/tester, redirect immediately
            if (user.role === 'developer') {
                router.push('/dashboard');
                return;
            }
            if (user.role === 'tester') {
                router.push('/tester');
                return;
            }
            if (user.role === 'admin' || user.role === 'super_admin') {
                router.push('/admin');
                return;
            }
            checkPendingRequest();
        } else if (!loading && !user) {
            setFetchLoading(false);
        }
    }, [user, loading]);

    const handleCheckStatus = async () => {
        setRefreshing(true);
        await refreshUser();
        setRefreshing(false);
    };

    // Auto-poll every 5 seconds while waiting for admin approval
    useEffect(() => {
        if (!pendingRequest) return;
        const interval = setInterval(async () => {
            await refreshUser();
        }, 5000);
        return () => clearInterval(interval);
    }, [pendingRequest]);

    const checkPendingRequest = async () => {
        if (!user) return;
        setFetchLoading(true);
        try {
            const { data } = await supabase
                .from('role_requests')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(1)
                .single();
            if (data && data.status === 'pending') {
                setPendingRequest(data);
            }
        } catch (e) {
            // no pending request
        } finally {
            setFetchLoading(false);
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setError(null);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            const applicationData = applyingFor === 'developer'
                ? { fullName: devForm.fullName, portfolio: devForm.portfolio, engine: devForm.engine, yearsExp: devForm.yearsExp, experience: devForm.projectDesc }
                : { fullName: testerForm.fullName, platforms: testerForm.platforms, hoursPerWeek: testerForm.hoursPerWeek, motivation: testerForm.motivation, experience: testerForm.experience, gamingYears: testerForm.gamingYears };

            const res = await fetch('/api/roles/apply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ requestedRole: applyingFor, applicationData })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to submit application');

            setApplyingFor(null);
            await checkPendingRequest();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || fetchLoading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <Loader2 className="animate-spin text-indigo-600" size={32} />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            {/* Application Modal Overlay */}
            {applyingFor && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !submitting && setApplyingFor(null)}>
                    <div
                        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className={`p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between ${applyingFor === 'developer' ? 'bg-indigo-50 dark:bg-indigo-900/20' : 'bg-rose-50 dark:bg-rose-900/20'} rounded-t-3xl`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${applyingFor === 'developer' ? 'bg-indigo-100 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-300' : 'bg-rose-100 dark:bg-rose-800 text-rose-600 dark:text-rose-300'}`}>
                                    {applyingFor === 'developer' ? <Code size={20} /> : <Gamepad2 size={20} />}
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-900 dark:text-white capitalize">{applyingFor} Application</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">All fields marked * are required</p>
                                </div>
                            </div>
                            <button onClick={() => !submitting && setApplyingFor(null)} className="p-2 rounded-xl hover:bg-white/50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-5">
                            {error && (
                                <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3">
                                    <AlertCircle size={18} className="shrink-0" />
                                    <p className="font-medium text-sm">{error}</p>
                                </div>
                            )}

                            {applyingFor === 'developer' ? (
                                <>
                                    <FormField label="Full Name *" value={devForm.fullName} onChange={v => setDevForm(f => ({ ...f, fullName: v }))} placeholder="e.g. Alex Johnson" />
                                    <FormField label="Portfolio / GitHub URL *" value={devForm.portfolio} onChange={v => setDevForm(f => ({ ...f, portfolio: v }))} placeholder="https://github.com/username" />
                                    <div>
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Primary Game Engine *</label>
                                        <select
                                            value={devForm.engine}
                                            onChange={e => setDevForm(f => ({ ...f, engine: e.target.value }))}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
                                        >
                                            {['Unity', 'Unreal Engine', 'Godot', 'GameMaker', 'Phaser', 'Custom Engine', 'Other'].map(e => <option key={e}>{e}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Years of Game Dev Experience *</label>
                                        <select
                                            value={devForm.yearsExp}
                                            onChange={e => setDevForm(f => ({ ...f, yearsExp: e.target.value }))}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
                                        >
                                            <option value="">Select...</option>
                                            {['Less than 1 year', '1–2 years', '3–5 years', '5–10 years', '10+ years'].map(e => <option key={e}>{e}</option>)}
                                        </select>
                                    </div>
                                    <FormField label="Describe your past projects or games *" value={devForm.projectDesc} onChange={v => setDevForm(f => ({ ...f, projectDesc: v }))} placeholder="Tell us about games you've built or shipped..." multiline />
                                </>
                            ) : (
                                <>
                                    <FormField label="Full Name *" value={testerForm.fullName} onChange={v => setTesterForm(f => ({ ...f, fullName: v }))} placeholder="e.g. Sam Rivera" />
                                    <div>
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Years of Gaming Experience *</label>
                                        <select
                                            value={testerForm.gamingYears}
                                            onChange={e => setTesterForm(f => ({ ...f, gamingYears: e.target.value }))}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none text-sm"
                                        >
                                            <option value="">Select...</option>
                                            {['Less than 1 year', '1–3 years', '3–7 years', '7–15 years', '15+ years'].map(e => <option key={e}>{e}</option>)}
                                        </select>
                                    </div>
                                    <FormField label="Platforms you play on *" value={testerForm.platforms} onChange={v => setTesterForm(f => ({ ...f, platforms: v }))} placeholder="e.g. PC, PlayStation 5, Nintendo Switch" />
                                    <div>
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Hours available per week for testing *</label>
                                        <select
                                            value={testerForm.hoursPerWeek}
                                            onChange={e => setTesterForm(f => ({ ...f, hoursPerWeek: e.target.value }))}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none text-sm"
                                        >
                                            <option value="">Select...</option>
                                            {['1–3 hours', '3–7 hours', '7–15 hours', '15+ hours'].map(e => <option key={e}>{e}</option>)}
                                        </select>
                                    </div>
                                    <FormField label="Any prior QA or game testing experience? *" value={testerForm.experience} onChange={v => setTesterForm(f => ({ ...f, experience: v }))} placeholder="Describe any testing, bug reporting, or QA work..." multiline />
                                    <FormField label="Why do you want to join PlayTestHub?" value={testerForm.motivation} onChange={v => setTesterForm(f => ({ ...f, motivation: v }))} placeholder="What motivates you to test indie games?" multiline />
                                </>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 pt-0 flex gap-3">
                            <button onClick={() => !submitting && setApplyingFor(null)} className="flex-1 py-3 rounded-2xl font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className={`flex-1 py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${applyingFor === 'developer' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-rose-600 hover:bg-rose-700'}`}
                            >
                                {submitting ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
                                {submitting ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="space-y-16 py-6">
                {/* Hero Section */}
                <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-indigo-950 to-slate-900 p-10 md:p-16 text-white">
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-10 left-10 w-72 h-72 bg-indigo-500 rounded-full blur-3xl" />
                        <div className="absolute bottom-10 right-10 w-96 h-96 bg-violet-500 rounded-full blur-3xl" />
                    </div>
                    <div className="relative z-10 max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-sm font-semibold mb-6 border border-indigo-500/30">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400"></span>
                            </span>
                            Welcome to PlayTestHub
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6 leading-tight">
                            The Hub for Game<br />
                            <span className="bg-linear-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                                Developers & Testers
                            </span>
                        </h1>
                        <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
                            PlayTestHub connects indie game developers with passionate playtesters. 
                            Upload builds, collect structured feedback, and get AI-powered insights — all in one place.
                        </p>
                        <div className="flex flex-wrap gap-8 mt-10">
                            {[
                                { icon: <Users size={20} />, label: 'Active Testers', value: '1K+' },
                                { icon: <Package size={20} />, label: 'Games Tested', value: '200+' },
                                { icon: <MessageSquare size={20} />, label: 'Feedback Reports', value: '10K+' },
                                { icon: <Star size={20} />, label: 'Avg Rating', value: '4.8★' },
                            ].map((stat) => (
                                <div key={stat.label} className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-indigo-300">{stat.icon}</div>
                                    <div>
                                        <p className="text-xl font-black">{stat.value}</p>
                                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{stat.label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Feature Cards */}
                <section>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Platform Features</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { icon: <Zap size={24} className="text-amber-500" />, bg: 'bg-amber-50 dark:bg-amber-900/20', title: 'Instant Build Uploads', desc: 'Share your game builds instantly and get real-time feedback from a curated tester community.' },
                            { icon: <BarChart3 size={24} className="text-indigo-500" />, bg: 'bg-indigo-50 dark:bg-indigo-900/20', title: 'AI-Powered Analytics', desc: 'Mistral AI analyzes tester feedback and surfaces actionable insights, bugs, and improvement paths.' },
                            { icon: <Users size={24} className="text-emerald-500" />, bg: 'bg-emerald-50 dark:bg-emerald-900/20', title: 'Managed Tester Pool', desc: 'Invite testers, run managed sessions, and gather structured data from real players.' }
                        ].map((f) => (
                            <div key={f.title} className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all group">
                                <div className={`w-12 h-12 ${f.bg} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>{f.icon}</div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Role Admission */}
                <section>
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 mb-5 shadow-sm">
                            <ShieldCheck size={28} />
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Join the Platform</h2>
                        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
                            Your account is currently pending role assignment. Complete an application form to apply — 
                            an admin will review and validate your request shortly.
                        </p>
                    </div>

                    {pendingRequest ? (
                        <div className="bg-white dark:bg-slate-900 p-10 rounded-3xl border border-amber-200 dark:border-amber-800/30 text-center shadow-lg max-w-lg mx-auto">
                            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Loader2 className="animate-spin text-amber-600 dark:text-amber-400" size={28} />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Application Under Review</h3>
                            <p className="text-slate-600 dark:text-slate-400 font-medium">
                                You've applied for the <strong className="text-indigo-600 dark:text-indigo-400 capitalize">{pendingRequest.requested_role}</strong> role.
                            </p>
                            <p className="text-slate-400 dark:text-slate-500 mt-2 text-sm mb-6">
                                Submitted {new Date(pendingRequest.created_at).toLocaleDateString()}
                            </p>
                            <button
                                onClick={handleCheckStatus}
                                disabled={refreshing}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl font-bold text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors disabled:opacity-50"
                            >
                                <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                                {refreshing ? 'Checking...' : 'Check Status'}
                            </button>
                            <p className="text-xs text-slate-400 dark:text-slate-600 mt-3">
                                If approved, you'll be redirected automatically.
                            </p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                            {/* Developer */}
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 hover:shadow-xl hover:border-indigo-200 dark:hover:border-indigo-800 transition-all flex flex-col items-center text-center group">
                                <div className="w-20 h-20 bg-indigo-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-all">
                                    <Code size={36} className="text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Developer</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 flex-1 leading-relaxed">
                                    Publish games, manage builds, invite playtesters, and view AI-powered analytics to improve your game.
                                </p>
                                <div className="w-full space-y-2 mb-6 text-left">
                                    {['Portfolio or GitHub link', 'Game engine experience', 'Description of past projects'].map(req => (
                                        <div key={req} className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                            <ChevronRight size={14} className="text-indigo-400 shrink-0" />
                                            {req}
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={() => { setError(null); setApplyingFor('developer'); }}
                                    className="w-full py-4 px-6 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2"
                                >
                                    <ArrowRight size={18} />
                                    Apply as Developer
                                </button>
                            </div>

                            {/* Tester */}
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 hover:shadow-xl hover:border-rose-200 dark:hover:border-rose-800 transition-all flex flex-col items-center text-center group">
                                <div className="w-20 h-20 bg-rose-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-rose-100 dark:group-hover:bg-rose-900/30 transition-all">
                                    <Gamepad2 size={36} className="text-rose-600 dark:text-rose-400" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Tester</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 flex-1 leading-relaxed">
                                    Discover public games, test unreleased builds, and provide critical feedback directly to developers.
                                </p>
                                <div className="w-full space-y-2 mb-6 text-left">
                                    {['Gaming experience & platforms', 'Hours available per week', 'Prior QA or testing experience'].map(req => (
                                        <div key={req} className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                            <ChevronRight size={14} className="text-rose-400 shrink-0" />
                                            {req}
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={() => { setError(null); setApplyingFor('tester'); }}
                                    className="w-full py-4 px-6 bg-rose-600 text-white rounded-2xl font-bold hover:bg-rose-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    <ArrowRight size={18} />
                                    Apply as Tester
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </Layout>
    );
}

function FormField({ label, value, onChange, placeholder, multiline = false }: {
    label: string; value: string; onChange: (v: string) => void; placeholder: string; multiline?: boolean;
}) {
    const base = "w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm transition-colors";
    return (
        <div>
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">{label}</label>
            {multiline
                ? <textarea rows={3} className={base} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
                : <input type="text" className={base} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
            }
        </div>
    );
}
