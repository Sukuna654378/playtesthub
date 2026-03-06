'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Layout from '@/components/Layout';
import { 
  Users, 
  Cpu, 
  BarChart3, 
  ShieldAlert, 
  ArrowUpRight,
  Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const [userCount, setUserCount] = useState<number | null>(null);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            
            if (!user) {
                router.push('/login');
                return;
            }

            const { data: userData } = await supabase
                .from('users')
                .select('role')
                .eq('id', user.id)
                .single();

            if (userData?.role === 'admin') {
                setAuthorized(true);
                // Fetch stats if admin
                const { count } = await supabase
                    .from('users')
                    .select('*', { count: 'exact', head: true });
                setUserCount(count);
            } else {
                router.push('/dashboard');
            }
            setLoading(false);
        };

        checkAuth();
    }, [router]);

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
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-black uppercase tracking-wider border border-red-100">
                      <ShieldAlert size={14} />
                      Admin Authorization Required
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">
                        SuperAdmin Dashboard
                    </h1>
                    <p className="text-xl text-slate-500 max-w-2xl leading-relaxed font-medium">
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
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
  };

  return (
    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-100/50 hover:shadow-2xl hover:shadow-indigo-100/50 transition-all group flex flex-col justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border", colorClasses[color])}>
            {icon}
          </div>
          <div className="p-2 bg-slate-50 rounded-xl text-slate-300 group-hover:text-indigo-600 transition-colors">
            <ArrowUpRight size={20} />
          </div>
        </div>
        
        <div className="space-y-1">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">{title}</h3>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Platform Vertical</p>
        </div>
      </div>

      <div className="mt-8 space-y-4 pt-6 border-t border-slate-50">
        {stats.map((stat, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">{stat.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-900 font-black">{stat.value}</span>
              {stat.trend && <span className="text-emerald-500 text-xs font-black">{stat.trend}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
