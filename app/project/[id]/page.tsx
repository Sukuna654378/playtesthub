'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import SessionForm from '@/components/SessionForm';
import BuildForm from '@/components/BuildForm';
import { useUser } from '@/lib/hooks/useUser';
import { supabase } from '@/lib/supabaseClient';
import { 
  Trash2, 
  Plus, 
  Package, 
  Activity, 
  Brain, 
  Download, 
  Link as LinkIcon, 
  Check, 
  Calendar, 
  ChevronLeft,
  AlertCircle,
  FileText,
  Clock,
  Bug,
  ListTodo,
  ExternalLink,
  ShieldAlert,
  Globe,
  Lock as LockIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Project {
    id: string;
    title: string;
    description: string;
    public: boolean;
    created_at: string;
}

interface Build {
    id: string;
    version: string;
    download_url: string;
    notes: string;
    created_at: string;
}

interface Session {
    id: string;
    title: string;
    token: string;
    start_time: string | null;
    end_time: string | null;
    build_id: string | null;
    created_at: string;
}

interface Summary {
    id: string;
    session_id: string;
    summary_text: string;
    top_bugs: any[];
    action_items: any[];
    created_at: string;
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user, loading: userLoading } = useUser();
    const router = useRouter();
    const [project, setProject] = useState<Project | null>(null);
    const [sessions, setSessions] = useState<Session[]>([]);
    const [builds, setBuilds] = useState<Build[]>([]);
    const [summaries, setSummaries] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(true);
    const [generatingSummary, setGeneratingSummary] = useState(false);
    const [showSessionForm, setShowSessionForm] = useState(false);
    const [showBuildForm, setShowBuildForm] = useState(false);
    const [copiedToken, setCopiedToken] = useState<string | null>(null);

    useEffect(() => {
        if (!userLoading && !user) {
            router.push('/auth');
        }
    }, [user, userLoading, router]);

    const fetchProject = async () => {
        if (!id) return;
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/projects/${id}`, {
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setProject(data.project);
                setSessions(data.sessions || []);
                setSummaries(data.summaries || []);
            } else {
                console.error('Error fetching project:', response.status);
            }
        } catch (err) {
            console.error('Network error fetching project:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchBuilds = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/builds?project_id=${id}`, {
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setBuilds(data.builds || []);
            }
        } catch (err) {
            console.error('Error fetching builds:', err);
        }
    };

    useEffect(() => {
        if (user && id) {
            fetchProject();
            fetchBuilds();
        }
    }, [user, id]);

    const deleteSession = async (sessionId: string) => {
        if (!confirm('Are you sure you want to delete this session and its summaries?')) return;
        
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/sessions/${sessionId}`, { 
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                setSessions(sessions.filter((s: Session) => s.id !== sessionId));
                setSummaries(summaries.filter((s: Summary) => s.session_id !== sessionId));
            } else {
                alert('Failed to delete session');
            }
        } catch (err) {
            console.error('Error deleting session:', err);
        }
    };

    const deleteBuild = async (buildId: string) => {
        if (!confirm('Are you sure you want to delete this build? Sessions linked to this build will also be deleted.')) return;
        
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/builds?id=${buildId}`, { 
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                setBuilds(builds.filter((b: Build) => b.id !== buildId));
                fetchProject();
            } else {
                alert('Failed to delete build');
            }
        } catch (err) {
            console.error('Error deleting build:', err);
        }
    };

    const deleteProject = async () => {
        if (!confirm('Are you sure you want to delete this WHOLE project and ALL its data? This cannot be undone.')) return;
        
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/projects/${id}`, { 
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                router.push('/dashboard');
            } else {
                alert('Failed to delete project');
            }
        } catch (err) {
            console.error('Error deleting project:', err);
        }
    };

    const generateAIReport = async (sessionId: string) => {
        setGeneratingSummary(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch('/api/summaries/generate', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                body: JSON.stringify({ session_id: sessionId }),
            });
            if (response.ok) {
                const data = await response.json();
                setSummaries([data.summary, ...summaries]);
            } else {
                const error = await response.json();
                alert(`Error: ${error.error}`);
            }
        } catch (err) {
            console.error('Error generating summary:', err);
        } finally {
            setGeneratingSummary(false);
        }
    };

    const copyToken = (token: string) => {
        navigator.clipboard.writeText(`${window.location.origin}/session/join/${token}`);
        setCopiedToken(token);
        setTimeout(() => setCopiedToken(null), 2000);
    };

    if (userLoading || loading) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
                    <Clock className="animate-spin mb-4" size={32} />
                    <p className="text-lg font-medium">Loading project details...</p>
                </div>
            </Layout>
        );
    }

    if (!user || !project) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
                    <AlertCircle className="mb-4 text-red-500" size={48} />
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Project Not Found</h2>
                    <p className="mb-6">The project you're looking for doesn't exist or you don't have access.</p>
                    <Link href="/dashboard" className="btn-primary">
                        Return to Dashboard
                    </Link>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-10">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="space-y-2">
                        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors mb-2">
                          <ChevronLeft size={16} />
                          Back to Dashboard
                        </Link>
                        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none">
                            {project.title}
                        </h1>
                        <p className="text-xl text-slate-500 max-w-2xl leading-relaxed">
                            {project.description || 'No description provided.'}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5",
                          project.public ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-slate-100 text-slate-700 border border-slate-200"
                        )}>
                          {project.public ? <Globe size={12} /> : <LockIcon size={12} />}
                          {project.public ? 'Public' : 'Private'}
                        </span>
                        <button
                            onClick={deleteProject}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-all border border-red-100"
                        >
                            <Trash2 size={16} />
                            Delete Project
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Builds Column */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                                <Package className="text-indigo-600" size={24} />
                                Builds
                            </h2>
                            <button
                                onClick={() => setShowBuildForm(!showBuildForm)}
                                className={cn(
                                    "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
                                    showBuildForm ? "bg-slate-100 text-slate-700 hover:bg-slate-200" : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100"
                                )}
                            >
                                {showBuildForm ? 'Cancel' : (
                                  <>
                                    <Plus size={16} />
                                    Add Build
                                  </>
                                )}
                            </button>
                        </div>

                        {showBuildForm && (
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 animate-in fade-in slide-in-from-top-4">
                                <BuildForm 
                                    projectId={id} 
                                    onSuccess={(newBuild: Build) => {
                                        setBuilds([newBuild, ...builds]);
                                        setShowBuildForm(false);
                                    }} 
                                />
                            </div>
                        )}

                        {builds.length === 0 ? (
                            <div className="py-12 px-6 bg-white rounded-2xl border-2 border-dashed border-slate-200 text-center">
                                <Package className="mx-auto text-slate-300 mb-4" size={40} />
                                <p className="text-slate-500 font-medium font-display">No builds uploaded yet.</p>
                                <button 
                                  onClick={() => setShowBuildForm(true)}
                                  className="mt-4 text-indigo-600 font-bold hover:text-indigo-700 text-sm"
                                >
                                  Upload Your First Build
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {builds.map((build: Build) => (
                                    <div key={build.id} className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-indigo-200 transition-all">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-lg font-bold text-slate-900">{build.version}</h3>
                                                <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                                  <Calendar size={12} />
                                                  {new Date(build.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <button 
                                                onClick={() => deleteBuild(build.id)}
                                                className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                                                title="Delete Build"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        {build.notes && (
                                            <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                                                {build.notes}
                                            </p>
                                        )}
                                        {build.download_url && (
                                            <a 
                                                href={build.download_url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors"
                                            >
                                                <Download size={14} />
                                                Download Build
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Test Sessions Column */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                                <Activity className="text-violet-600" size={24} />
                                Test Sessions
                            </h2>
                            <button
                                onClick={() => setShowSessionForm(!showSessionForm)}
                                className={cn(
                                    "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
                                    showSessionForm ? "bg-slate-100 text-slate-700 hover:bg-slate-200" : "bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-100"
                                )}
                            >
                                {showSessionForm ? 'Cancel' : (
                                  <>
                                    <Plus size={16} />
                                    New Session
                                  </>
                                )}
                            </button>
                        </div>

                        {showSessionForm && (
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 animate-in fade-in slide-in-from-top-4">
                                <SessionForm
                                    projectId={id}
                                    onSuccess={(data: any) => {
                                        setShowSessionForm(false);
                                        setSessions([data.session, ...sessions]);
                                    }}
                                />
                            </div>
                        )}

                        {sessions.length === 0 ? (
                            <div className="py-12 px-6 bg-white rounded-2xl border-2 border-dashed border-slate-200 text-center">
                                <Activity className="mx-auto text-slate-300 mb-4" size={40} />
                                <p className="text-slate-500 font-medium">No test sessions created yet.</p>
                                <button 
                                  onClick={() => setShowSessionForm(true)}
                                  className="mt-4 text-violet-600 font-bold hover:text-violet-700 text-sm"
                                >
                                  Create Your First Session
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {sessions.map((session: Session) => (
                                    <div key={session.id} className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-violet-200 transition-all group">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="space-y-1">
                                                <h3 className="text-lg font-bold text-slate-900 group-hover:text-violet-600 transition-colors">
                                                    {session.title}
                                                </h3>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                                        <Calendar size={12} />
                                                        {new Date(session.created_at).toLocaleDateString()}
                                                    </span>
                                                    {session.build_id && (
                                                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-tight rounded-md border border-slate-200 flex items-center gap-1">
                                                            <Package size={10} />
                                                            {builds.find(b => b.id === session.build_id)?.version || 'Build'}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => deleteSession(session.id)}
                                                className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                title="Delete Session"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        <div className="flex flex-col sm:flex-row gap-2">
                                            <button
                                                onClick={() => copyToken(session.token)}
                                                className={cn(
                                                    "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex-1",
                                                    copiedToken === session.token 
                                                      ? "bg-emerald-500 text-white" 
                                                      : "bg-slate-900 text-white hover:bg-slate-800"
                                                )}
                                            >
                                                {copiedToken === session.token ? (
                                                  <>
                                                    <Check size={16} />
                                                    Copied Link
                                                  </>
                                                ) : (
                                                  <>
                                                    <LinkIcon size={16} />
                                                    Invite Link
                                                  </>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => generateAIReport(session.id)}
                                                disabled={generatingSummary}
                                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-indigo-600 border border-indigo-200 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-all flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Brain size={16} className={cn(generatingSummary && "animate-pulse")} />
                                                {generatingSummary ? 'Synthesizing...' : 'AI Report'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Insights Section */}
                {summaries.length > 0 && (
                    <div className="space-y-8 pt-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
                              <Brain className="text-white" size={20} />
                            </div>
                            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
                                Recent AI Insights
                            </h2>
                        </div>

                        <div className="space-y-8">
                            {summaries.map((summary: Summary) => (
                                <div key={summary.id} className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm hover:shadow-xl transition-all duration-300">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
                                        <div className="flex items-center gap-4">
                                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-indigo-600">
                                            <FileText size={24} />
                                          </div>
                                          <div>
                                              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Session Report</p>
                                              <h3 className="text-lg font-bold text-slate-900">
                                                {sessions.find(s => s.id === summary.session_id)?.title || 'Test Session'}
                                              </h3>
                                          </div>
                                        </div>
                                        <div className="text-right">
                                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Generated On</p>
                                          <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 justify-end">
                                            <Clock size={14} />
                                            {new Date(summary.created_at).toLocaleString()}
                                          </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        {/* Analysis Column */}
                                        <div className="lg:col-span-1 space-y-6">
                                            <h4 className="text-sm font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-2">
                                              Executive Summary
                                            </h4>
                                            {(() => {
                                                try {
                                                    const parsed = JSON.parse(summary.summary_text);
                                                    if (parsed.summary) {
                                                        return (
                                                            <div className="space-y-4">
                                                                <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                                                                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-tight mb-2">Build Health</p>
                                                                  <p className="text-slate-900 font-semibold">{parsed.summary.health}</p>
                                                                </div>
                                                                <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100">
                                                                  <p className="text-xs font-bold text-red-400 uppercase tracking-tight mb-2">Critical Blocker</p>
                                                                  <p className="text-slate-900 font-semibold leading-snug">{parsed.summary.biggest_issue}</p>
                                                                </div>
                                                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                                                                  <p className="text-xs font-bold text-slate-400 uppercase tracking-tight mb-2">Core Stability</p>
                                                                  <p className="text-slate-900 font-semibold">{parsed.summary.stability}</p>
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    return <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{summary.summary_text}</p>;
                                                } catch (e) {
                                                    return <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{summary.summary_text}</p>;
                                                }
                                            })()}
                                        </div>

                                        {/* Bugs & Action Items Column */}
                                        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="bg-red-50 rounded-3xl p-6 border border-red-100">
                                                <h4 className="text-lg font-bold text-red-700 mb-4 flex items-center gap-2">
                                                    <Bug size={20} />
                                                    Top Bugs
                                                </h4>
                                                <div className="space-y-4">
                                                    {summary.top_bugs.length > 0 ? summary.top_bugs.map((bug: any, i: number) => (
                                                        <div key={i} className="bg-white/50 rounded-xl p-3 border border-red-200/50">
                                                            <div className="flex items-center justify-between mb-1">
                                                              <span className="text-indigo-900 font-bold text-sm tracking-tight">{bug.bug}</span>
                                                              <span className={cn(
                                                                "text-[10px] uppercase font-black px-1.5 py-0.5 rounded-md",
                                                                bug.severity === 'Critical' ? "bg-red-600 text-white" : "bg-red-100 text-red-700"
                                                              )}>{bug.severity}</span>
                                                            </div>
                                                            {bug.repro_steps && <p className="text-[11px] text-red-600/80 leading-normal italic line-clamp-2">Repro: {bug.repro_steps}</p>}
                                                        </div>
                                                    )) : <p className="text-sm text-red-400 font-medium italic">No bugs identified in this session.</p>}
                                                </div>
                                            </div>

                                            <div className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100">
                                                <h4 className="text-lg font-bold text-emerald-700 mb-4 flex items-center gap-2">
                                                    <ListTodo size={20} />
                                                    Next Steps
                                                </h4>
                                                <div className="space-y-3">
                                                    {summary.action_items.length > 0 ? summary.action_items.map((item: any, i: number) => (
                                                        <div key={i} className="flex gap-3 items-start bg-white/50 rounded-xl p-3 border border-emerald-200/50">
                                                          <div className={cn(
                                                            "w-2 h-2 rounded-full mt-1.5 shrink-0",
                                                            item.priority === 'High' ? "bg-emerald-600" : "bg-emerald-300"
                                                          )} />
                                                          <div>
                                                            <p className="text-xs font-bold text-emerald-800 tracking-tight">{item.priority} Priority</p>
                                                            <p className="text-[13px] text-emerald-700 leading-snug">{item.task || item.item}</p>
                                                          </div>
                                                        </div>
                                                    )) : <p className="text-sm text-emerald-400 font-medium italic">No action items suggested yet.</p>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
