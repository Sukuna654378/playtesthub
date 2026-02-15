'use client';

import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import { 
  Gamepad2, 
  Microscope, 
  Star, 
  Clock, 
  Play,
  CheckCircle2,
  Bug,
  MessageCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function PlaytestPage() {
    const { user, loading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user && !['tester', 'super_admin'].includes(user.role)) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading) return null;

    return (
        <Layout>
            <div className="space-y-12 py-10">
                <div className="space-y-2">
                    <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Testing Arena</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium">Your assigned development builds and active testing sessions.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Active Session Card */}
                  <div className="bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 rounded-[40px] p-10 relative overflow-hidden group shadow-2xl shadow-indigo-500/5 dark:shadow-none hover:border-indigo-600 transition-all duration-500 border-2">
                    <div className="flex items-center justify-between mb-8">
                      <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-indigo-200 dark:shadow-none">
                        <Play size={28} className="fill-white translate-x-0.5" />
                      </div>
                      <div className="px-4 py-2 bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-2xl text-xs font-black uppercase tracking-widest border border-rose-100 dark:border-rose-900/50 flex items-center gap-2">
                        <div className="w-2 h-2 bg-rose-600 rounded-full animate-pulse" />
                        Live Now
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Cyber-Ninja Combat Alpha</h3>
                        <p className="text-slate-500 dark:text-slate-400 font-bold leading-relaxed">Join the latest combat mechanics test. Focus on parry timing and frame windows.</p>
                      </div>
                      
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-2xl text-slate-600 dark:text-slate-300 text-xs font-bold">
                          <Clock size={14} />
                          <span>45m Remaining</span>
                        </div>
                        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-2xl text-slate-600 dark:text-slate-300 text-xs font-bold">
                          <Bug size={14} />
                          <span>8 Bugs Logged</span>
                        </div>
                      </div>

                      <button className="btn-primary w-full h-16 rounded-[24px] text-lg font-black group-hover:scale-[1.02] transition-transform">
                        Enter Simulation Uplink
                      </button>
                    </div>
                  </div>

                  {/* Accomplishments */}
                  <div className="bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-[40px] p-10 flex flex-col justify-between">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-8">Your Impact Score</h3>
                      <div className="flex items-center gap-6 mb-12">
                        <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-[32px] flex items-center justify-center text-4xl text-indigo-600 shadow-xl border border-slate-100 dark:border-slate-800">
                          <Star size={40} className="fill-indigo-600" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-4xl font-black text-slate-900 dark:text-white">Elite Tester</p>
                          <p className="text-slate-500 dark:text-slate-500 font-black uppercase tracking-widest text-xs">Top 2% Globally</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                          <CheckCircle2 size={24} className="text-emerald-500 mb-3" />
                          <p className="text-2xl font-black text-slate-900 dark:text-white leading-none mb-1">128</p>
                          <p className="text-slate-500 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest">Tests Done</p>
                        </div>
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                          <MessageCircle size={24} className="text-indigo-500 mb-3" />
                          <p className="text-2xl font-black text-slate-900 dark:text-white leading-none mb-1">942</p>
                          <p className="text-slate-500 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest">Feedbacks</p>
                        </div>
                      </div>
                    </div>

                    <button className="mt-8 text-indigo-600 dark:text-indigo-400 font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:translate-x-1 transition-transform">
                      Browse Open Calls
                      <Play size={12} className="fill-indigo-600 dark:fill-indigo-400" />
                    </button>
                  </div>
                </div>
            </div>
        </Layout>
    );
}
