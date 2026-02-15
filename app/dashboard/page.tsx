'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Activity, 
  ArrowUpRight, 
  ArrowDownRight,
  MessageSquare,
  Package,
  Clock,
  Zap,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
    const { user, loading: userLoading } = useUser();
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userLoading && !user) {
            router.push('/auth');
        } else if (user) {
            setLoading(false);
        }
    }, [user, userLoading, router]);

    if (userLoading || loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-10 py-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                        Analytics Hub
                    </h1>
                    <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">
                        Real-time visualization of your game's testing performance and tester sentiment.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <button className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-bold">24h</button>
                    <button className="px-4 py-2 text-slate-500 hover:text-slate-900 dark:hover:text-white text-sm font-bold">7d</button>
                    <button className="px-4 py-2 text-slate-500 hover:text-slate-900 dark:hover:text-white text-sm font-bold">30d</button>
                  </div>
                </div>

                {/* Performance Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard 
                    label="Active Testers" 
                    value="1,284" 
                    trend="+12%" 
                    isUp={true} 
                    icon={<Users size={20} />} 
                  />
                  <StatCard 
                    label="Session Uplink" 
                    value="42" 
                    trend="+5%" 
                    isUp={true} 
                    icon={<Activity size={20} />} 
                  />
                  <StatCard 
                    label="Feedback Volume" 
                    value="3,942" 
                    trend="-2%" 
                    isUp={false} 
                    icon={<MessageSquare size={20} />} 
                  />
                  <StatCard 
                    label="Build Velocity" 
                    value="8.4/wk" 
                    trend="+18%" 
                    isUp={true} 
                    icon={<Package size={20} />} 
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Main Chart Placeholder */}
                  <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 p-8 min-h-[400px] relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Tester Acquisition</h3>
                        <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Growth Analytics</p>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-500 font-black">
                        <TrendingUp size={20} />
                        <span>High Velocity</span>
                      </div>
                    </div>
                    
                    {/* Simulated Visualization */}
                    <div className="absolute inset-x-0 bottom-0 h-48 flex items-end px-8 gap-3">
                      {[40, 70, 45, 90, 65, 80, 55, 100, 85, 75, 95, 110].map((h, i) => (
                        <div 
                          key={i} 
                          className="flex-1 bg-indigo-50 dark:bg-indigo-950/30 rounded-t-xl group-hover:bg-indigo-600 transition-all duration-500" 
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                    
                    <div className="absolute inset-0 bg-linear-to-t from-white dark:from-slate-900 via-transparent h-full flex items-center justify-center pointer-events-none">
                      <div className="px-6 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full text-xs font-black uppercase tracking-widest translate-y-24">
                        Dynamic Visualization Powered by PlayTestHub AI
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-slate-900 dark:bg-black rounded-[40px] p-8 text-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black tracking-tight">Recent Uplinks</h3>
                        <Zap size={24} className="text-amber-400 animate-pulse" />
                      </div>
                      <div className="space-y-6">
                        <ActivityItem 
                          title="Mobile RPG Build v1.4" 
                          time="2m ago" 
                          status="UPLOADING"
                          icon={<Package size={16} />} 
                        />
                        <ActivityItem 
                          title="Session: Alpha Combat" 
                          time="14m ago" 
                          status="LIVE"
                          icon={<LayoutDashboard size={16} />} 
                        />
                        <ActivityItem 
                          title="Feedback: Bug #12" 
                          time="1h ago" 
                          status="NEW"
                          icon={<MessageSquare size={16} />} 
                        />
                      </div>
                    </div>
                    
                    <button className="w-full mt-8 py-4 bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl font-black text-sm uppercase tracking-widest transition-all">
                      View Full System Logs
                    </button>
                  </div>
                </div>
            </div>
        </Layout>
    );
}

function StatCard({ label, value, trend, isUp, icon }: any) {
  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none hover:border-indigo-500/30 transition-all group">
      <div className="flex items-center justify-between mb-6">
        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all transform group-hover:rotate-6">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1 font-black text-sm",
          isUp ? "text-emerald-500" : "text-rose-500"
        )}>
          {isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          {trend}
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
        <p className="text-slate-500 dark:text-slate-500 text-sm font-bold uppercase tracking-widest">{label}</p>
      </div>
    </div>
  );
}

function ActivityItem({ title, time, status, icon }: any) {
  return (
    <div className="flex items-center gap-4 group cursor-pointer">
      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white/40 group-hover:bg-white/10 group-hover:text-white transition-all">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-white tracking-tight truncate">{title}</p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{status}</span>
          <span className="text-[10px] text-white/30">•</span>
          <span className="text-[10px] text-white/30 font-bold">{time}</span>
        </div>
      </div>
      <div className="w-8 h-8 rounded-full border border-white/5 flex items-center justify-center text-white/20 group-hover:border-white/20 group-hover:text-white transition-all opacity-0 group-hover:opacity-100">
        <ArrowUpRight size={14} />
      </div>
    </div>
  );
}
