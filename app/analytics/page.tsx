'use client';

import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  PieChart, 
  Activity,
  ShieldAlert,
  ArrowUpRight,
  Database
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AnalyticsPage() {
    const { user, loading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user && !['super_admin', 'admin', 'developer'].includes(user.role)) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading) return null;

    return (
        <Layout>
            <div className="space-y-12 py-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-800/50">
                          <ShieldAlert size={12} />
                          Authorized Admin View
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Global Analytics</h1>
                        <p className="text-xl text-slate-500 dark:text-slate-400 font-medium">Platform-wide performance monitoring and unit conversion tracking.</p>
                    </div>
                    
                    <button className="btn-primary gap-2 h-14 px-8 rounded-[24px]">
                      <Database size={20} />
                      <span>Export Raw Data</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[40px] p-10 min-h-[500px] shadow-2xl shadow-slate-200/50 dark:shadow-none">
                      <div className="flex items-center justify-between mb-12">
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">Revenue & Growth Path</h3>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-indigo-600 rounded-full" />
                            <span className="text-xs font-bold text-slate-500">Premium</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-indigo-200 dark:bg-slate-800 rounded-full" />
                            <span className="text-xs font-bold text-slate-500">Free</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center justify-center h-[300px] text-slate-400 gap-4">
                        <PieChart size={64} className="opacity-20 translate-y-4" />
                        <p className="text-sm font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-6 py-2 rounded-full">Chart Processing Engine loading...</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <AnalyticsCard 
                      title="Success Rate" 
                      value="98.2%" 
                      icon={<Target className="text-emerald-500" />} 
                      trend="+0.4%"
                    />
                    <AnalyticsCard 
                      title="Avg Session" 
                      value="24.5m" 
                      icon={<Activity className="text-indigo-500" />} 
                      trend="+2.1m"
                    />
                    <div className="p-8 bg-slate-900 rounded-[40px] text-white">
                      <h4 className="text-xl font-black mb-6">System Health</h4>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm font-bold">
                          <p className="text-slate-400">Database Uptime</p>
                          <p className="text-emerald-400">99.99%</p>
                        </div>
                        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div className="w-[99%] h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
            </div>
        </Layout>
    );
}

function AnalyticsCard({ title, value, icon, trend }: any) {
  return (
    <div className="p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] group">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <div className="flex items-center gap-1 text-xs font-black text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/50">
          <ArrowUpRight size={14} />
          {trend}
        </div>
      </div>
      <div>
        <p className="text-slate-500 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{title}</p>
        <h4 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</h4>
      </div>
    </div>
  );
}
