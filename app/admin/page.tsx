'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import { ShieldCheck } from 'lucide-react';
import React from 'react';
import { 
  Users, 
  Cpu, 
  BarChart3, 
  ShieldAlert, 
  ArrowUpRight,
  Activity,
  CheckCircle2,
  XCircle,
  Loader2,
  UserCircle,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminPage() {
    const { user, loading: userLoading } = useUser();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const [userCount, setUserCount] = useState<number | null>(null);
    const [requests, setRequests] = useState<any[]>([]);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (userLoading) return;
            
            if (!user) {
                router.push('/');
                return;
            }

            if (user.role === 'admin' || user.role === 'super_admin') {
                setAuthorized(true);

                // Use the server API to bypass RLS
                const { data: { session } } = await supabase.auth.getSession();
                const token = session?.access_token;

                const res = await fetch('/api/admin/requests', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setRequests(data.requests || []);
                    setUserCount(data.userCount ?? null);
                }
            } else {
                router.push('/dashboard');
            }
            setLoading(false);
        };

        fetchDashboardData();
    }, [user, userLoading, router]);

    const handleAction = async (requestId: string, action: 'approved' | 'rejected') => {
        setActionLoading(requestId);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;
            
            const res = await fetch('/api/roles/manage', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ requestId, action })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setRequests(prev => prev.filter(req => req.id !== requestId));
        } catch (error: any) {
            alert(error.message);
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="min-h-[60vh] flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    if (!authorized) return null;
    return (
        <Layout>
            <div className="space-y-10 py-6">
                <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-full text-xs font-black uppercase tracking-wider border border-red-100 dark:border-red-900/30">
                      <ShieldAlert size={14} />
                      Admin Authorization Required
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                        SuperAdmin Dashboard
                    </h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed font-medium">
                        System-wide analytics and user management. This portal provides sensitive insights into platform growth and AI resource consumption.
                    </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AdminCard 
                      title="Users Tracking" 
                      icon={<Users size={24} />}
                      stats={[
                        { label: "Total Registered", value: userCount?.toString() || "--" },
                        { label: "Active Today", value: "--", trend: "+--%" }
                      ]}
                      color="indigo"
                    />
                    
                    <AdminCard 
                      title="AI Infrastructure" 
                      icon={<Cpu size={24} />}
                      stats={[
                        { label: "Mistral Requests", value: "--" },
                        { label: "Avg Latency", value: "-- ms" }
                      ]}
                      color="purple"
                    />
                    
                    <AdminCard 
                      title="Project Ecosystem" 
                      icon={<BarChart3 size={24} />}
                      stats={[
                        { label: "Total Projects", value: "--" },
                        { label: "Builds Uploaded", value: "--" }
                      ]}
                      color="emerald"
                    />
                </div>

                {/* Role Admissions */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Clock size={20} className="text-slate-400" />
                            Pending Validations
                        </h2>
                        <span className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-full">
                            {requests.length} Requests
                        </span>
                    </div>

                    {requests.length === 0 ? (
                        <div className="p-12 text-center">
                            <ShieldCheck size={48} className="text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">All Caught Up</h3>
                            <p className="text-slate-500 dark:text-slate-400">There are no pending role requests at this time.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {requests.map(req => (
                                <RequestCard
                                    key={req.id}
                                    req={req}
                                    actionLoading={actionLoading}
                                    onAction={handleAction}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* System Status */}
                <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-10">
                    <Activity size={120} />
                  </div>
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-black tracking-tight">System Status</h3>
                      <p className="text-slate-400 font-medium">All systems operational. No major incidents reported in the last 24 hours.</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white/10 px-6 py-3 rounded-2xl border border-white/10">
                      <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
                      <span className="font-bold text-sm tracking-widest uppercase">Live Connection: OK</span>
                    </div>
                  </div>
                </div>
            </div>
        </Layout>
    );
}

function AdminCard({ title, icon, stats, color }: { title: string, icon: React.ReactNode, stats: any[], color: string }) {
  const colorClasses: any = {
    indigo: "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800/50",
    purple: "bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-800/50",
    emerald: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/50",
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none hover:shadow-2xl hover:shadow-indigo-100/50 dark:hover:border-indigo-800/50 transition-all group flex flex-col justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border", colorClasses[color])}>
            {icon}
          </div>
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-300 dark:text-slate-600 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            <ArrowUpRight size={20} />
          </div>
        </div>
        
        <div className="space-y-1">
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{title}</h3>
          <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Platform Vertical</p>
        </div>
      </div>

      <div className="mt-8 space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
        {stats.map((stat, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{stat.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-900 dark:text-white font-black">{stat.value}</span>
              {stat.trend && <span className="text-emerald-500 text-xs font-black">{stat.trend}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RequestCard({ req, actionLoading, onAction }: { req: any; actionLoading: string | null; onAction: (id: string, action: 'approved' | 'rejected') => void }) {
    const [expanded, setExpanded] = React.useState(false);
    const appData = req.application_data || {};
    const isDev = req.requested_role === 'developer';

    const fields = isDev ? [
        { label: 'Full Name', value: appData.fullName },
        { label: 'Portfolio / GitHub', value: appData.portfolio },
        { label: 'Engine', value: appData.engine },
        { label: 'Experience', value: appData.yearsExp },
        { label: 'Projects Description', value: appData.experience },
    ] : [
        { label: 'Full Name', value: appData.fullName },
        { label: 'Gaming Experience', value: appData.gamingYears },
        { label: 'Platforms', value: appData.platforms },
        { label: 'Hours/Week', value: appData.hoursPerWeek },
        { label: 'Testing Experience', value: appData.experience },
        { label: 'Motivation', value: appData.motivation },
    ];

    return (
        <div className="border-b border-slate-100 dark:border-slate-800 last:border-0">
            <div className="p-6 flex flex-col md:flex-row items-start gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                {/* Left: info */}
                <div className="flex-1 flex items-start gap-4 w-full">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isDev ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400'}`}>
                        <UserCircle size={24} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900 dark:text-white truncate">{req.email || 'Unknown User'}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className={`text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${isDev ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400'}`}>
                                {req.requested_role}
                            </span>
                            {appData.fullName && <span className="text-xs text-slate-500 dark:text-slate-400">· {appData.fullName}</span>}
                            <span className="text-xs text-slate-400 dark:text-slate-600">· {new Date(req.created_at).toLocaleDateString()}</span>
                        </div>

                        {/* Expandable application data */}
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="mt-3 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1"
                        >
                            {expanded ? 'Hide' : 'View'} application details
                            <svg className={`w-3 h-3 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </button>

                        {expanded && (
                            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl space-y-3 border border-slate-100 dark:border-slate-800">
                                {fields.filter(f => f.value).map(f => (
                                    <div key={f.label}>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-0.5">{f.label}</p>
                                        <p className="text-sm text-slate-700 dark:text-slate-300">{f.value}</p>
                                    </div>
                                ))}
                                {fields.every(f => !f.value) && (
                                    <p className="text-sm text-slate-400 italic">No application data submitted.</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: actions */}
                <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                    <button
                        onClick={() => onAction(req.id, 'rejected')}
                        disabled={actionLoading === req.id}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                        <XCircle size={18} /> Reject
                    </button>
                    <button
                        onClick={() => onAction(req.id, 'approved')}
                        disabled={actionLoading === req.id}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
                    >
                        {actionLoading === req.id ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
                        Approve
                    </button>
                </div>
            </div>
        </div>
    );
}

