'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { 
  Sun, 
  Moon, 
  Monitor, 
  User, 
  Shield, 
  Bell,
  Check,
  Mail,
  Camera,
  LogOut,
  ChevronRight,
  Sparkles,
  Command,
  Zap,
  Lock,
  Eye,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/lib/hooks/useUser';
import supabase from '@/lib/supabaseClient';

export default function SettingsPage() {
    const { user } = useUser();
    const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState('appearance');

    useEffect(() => {
        setMounted(true);
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system' || 'system';
        setTheme(savedTheme);
    }, []);

    const updateThemeAttribute = (targetTheme: 'light' | 'dark' | 'system') => {
        const root = window.document.documentElement;
        if (targetTheme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            root.setAttribute('data-theme', systemTheme);
        } else {
            root.setAttribute('data-theme', targetTheme);
        }
    };

    const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeAttribute(newTheme);
    };

    if (!mounted) return null;

    return (
        <Layout>
            <div className="max-w-6xl mx-auto py-10 px-6">
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Navigation Sidebar */}
                    <aside className="w-full lg:w-72 space-y-2">
                        <div className="mb-10">
                          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-3">Settings</h1>
                          <p className="text-slate-500 dark:text-slate-500 font-bold uppercase tracking-widest text-xs">Internal Control Panel</p>
                        </div>
                        
                        <NavButton 
                          active={activeTab === 'appearance'} 
                          onClick={() => setActiveTab('appearance')}
                          label="Appearance"
                          icon={<Eye size={18} />}
                        />
                        <NavButton 
                          active={activeTab === 'account'} 
                          onClick={() => setActiveTab('account')}
                          label="Account Profile"
                          icon={<User size={18} />}
                        />
                        <NavButton 
                          active={activeTab === 'security'} 
                          onClick={() => setActiveTab('security')}
                          label="Security & Auth"
                          icon={<Lock size={18} />}
                        />
                        <NavButton 
                          active={activeTab === 'notifications'} 
                          onClick={() => setActiveTab('notifications')}
                          label="Notifications"
                          icon={<Bell size={18} />}
                        />
                        
                        <div className="pt-8 mt-8 border-t border-slate-100 dark:border-slate-800">
                          <button className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-bold transition-all">
                            <Trash2 size={18} />
                            <span>Delete Identity</span>
                          </button>
                        </div>
                    </aside>

                    {/* Content Area */}
                    <main className="flex-1 space-y-12">
                        {activeTab === 'appearance' && (
                          <section className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="space-y-4">
                              <h2 className="text-3xl font-black text-slate-900 dark:text-white">Interface Customization</h2>
                              <p className="text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Choose the aesthetic that fits your workflow. Dark mode is optimized for long testing sessions.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              <ThemeOption 
                                title="Solar Light" 
                                description="Maximum contrast"
                                icon={<Sun size={24} />}
                                active={theme === 'light'}
                                onClick={() => handleThemeChange('light')}
                              />
                              <ThemeOption 
                                title="Deep Dark" 
                                description="Power saver"
                                icon={<Moon size={24} />}
                                active={theme === 'dark'}
                                onClick={() => handleThemeChange('dark')}
                              />
                              <ThemeOption 
                                title="Auto Sync" 
                                description="OS Preference"
                                icon={<Monitor size={24} />}
                                active={theme === 'system'}
                                onClick={() => handleThemeChange('system')}
                              />
                            </div>

                            <div className="p-8 bg-indigo-600 rounded-[32px] text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
                                  <Sparkles size={120} />
                                </div>
                                <div className="relative z-10 space-y-4 max-w-md">
                                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20">
                                    <Zap size={14} className="text-amber-300 fill-amber-300" />
                                    Experimental
                                  </div>
                                  <h3 className="text-2xl font-black tracking-tight leading-none">AI Adaptive UI</h3>
                                  <p className="text-indigo-100 font-medium">Coming soon: The platform will automatically adjust its contrast and colors based on your session feedback sentiment.</p>
                                </div>
                            </div>
                          </section>
                        )}

                        {activeTab === 'account' && (
                           <section className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="space-y-4">
                              <h2 className="text-3xl font-black text-slate-900 dark:text-white">Profile Identity</h2>
                              <p className="text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Your professional credentials and testing reputation.</p>
                            </div>

                            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[40px] p-10 space-y-10">
                              <div className="flex flex-col sm:flex-row items-center gap-8">
                                <div className="relative group">
                                  <div className="w-32 h-32 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 border-4 border-white dark:border-slate-800 shadow-xl">
                                    <User size={64} />
                                  </div>
                                  <button className="absolute bottom-0 right-0 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl hover:scale-110 transition-transform">
                                    <Camera size={20} />
                                  </button>
                                </div>
                                <div className="flex-1 text-center sm:text-left space-y-2">
                                  <h4 className="text-2xl font-black text-slate-900 dark:text-white">{user?.email?.split('@')[0]}</h4>
                                  <p className="text-slate-500 font-bold flex items-center gap-2 justify-center sm:justify-start">
                                    <Mail size={16} />
                                    {user?.email}
                                  </p>
                                  <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl text-xs font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-800/50 mt-2">
                                    <Shield size={14} />
                                    Role: {user?.role === 'developer' ? 'Lead Developer' : user?.role} Access
                                  </div>
                                </div>
                              </div>
                            </div>
                          </section>
                        )}

                        {activeTab === 'security' && (
                          <section className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="space-y-4">
                              <h2 className="text-3xl font-black text-slate-900 dark:text-white">Security & Authentication</h2>
                              <p className="text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Manage your passwords and active sessions.</p>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-8 space-y-6">
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                  <Lock size={20} className="text-indigo-600" />
                                  Update Password
                                </h3>
                                <div className="space-y-4">
                                  <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Current Password</label>
                                    <input type="password" placeholder="••••••••" className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none" />
                                  </div>
                                  <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">New Password</label>
                                    <input type="password" placeholder="••••••••" className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none" />
                                  </div>
                                </div>
                                <button className="btn-primary py-3 px-8 rounded-xl font-bold">Update Security Key</button>
                              </div>

                              <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 rounded-[32px] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                                <div className="space-y-1">
                                  <h3 className="text-xl font-bold text-rose-900 dark:text-rose-100">Danger Zone</h3>
                                  <p className="text-rose-600 dark:text-rose-400 text-sm font-medium">Log out of all other active sessions and devices.</p>
                                </div>
                                <button className="px-6 py-3 bg-rose-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200 dark:shadow-none">Purge All Sessions</button>
                              </div>
                            </div>
                          </section>
                        )}

                        {activeTab === 'notifications' && (
                          <section className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="space-y-4">
                              <h2 className="text-3xl font-black text-slate-900 dark:text-white">Notification Preferences</h2>
                              <p className="text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Control how and when you receive updates about your playtests.</p>
                            </div>

                            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] divide-y divide-slate-100 dark:divide-slate-800">
                              <NotificationToggle 
                                title="Session Reports" 
                                description="Receive an AI summary after every playtest session concludes." 
                                active={true}
                              />
                              <NotificationToggle 
                                title="Tester Feedback" 
                                description="Get notified immediately when a tester submits new feedback." 
                                active={false}
                              />
                              <NotificationToggle 
                                title="Platform Updates" 
                                description="Stay informed about new features and scheduled maintenance." 
                                active={true}
                              />
                            </div>
                          </section>
                        )}
                    </main>
                </div>
            </div>
        </Layout>
    );
}

function NavButton({ active, onClick, label, icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 w-full px-5 py-4 rounded-2xl transition-all duration-300 font-bold",
        active 
          ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl shadow-slate-200 dark:shadow-none translate-x-1" 
          : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
      )}
    >
      <div className={cn(
        "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
        active ? "bg-white/10 dark:bg-slate-100" : "bg-slate-100 dark:bg-slate-800"
      )}>
        {icon}
      </div>
      <span>{label}</span>
      {active && <ChevronRight size={18} className="ml-auto opacity-50" />}
    </button>
  );
}

function NotificationToggle({ title, description, active }: any) {
  return (
    <div className="p-8 flex items-center justify-between gap-6">
      <div className="space-y-1">
        <h4 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h4>
        <p className="text-slate-500 dark:text-slate-500 text-sm font-medium">{description}</p>
      </div>
      <button className={cn(
        "w-14 h-8 rounded-full transition-all relative p-1",
        active ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-700"
      )}>
        <div className={cn(
          "w-6 h-6 bg-white rounded-full shadow-sm transition-all",
          active ? "translate-x-6" : "translate-x-0"
        )} />
      </button>
    </div>
  );
}

function ThemeOption({ title, description, icon, active, onClick }: any) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "p-8 rounded-[32px] border text-left transition-all duration-500 group relative overflow-hidden h-full flex flex-col",
                active 
                    ? "bg-white dark:bg-indigo-900/10 border-indigo-600 shadow-2xl shadow-indigo-100 dark:shadow-none" 
                    : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-slate-800"
            )}
        >
            <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500",
                active ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none" : "bg-white dark:bg-slate-800 text-slate-400 group-hover:text-indigo-500 group-hover:scale-110"
            )}>
                {icon}
            </div>
            <div className="space-y-1 flex-1">
                <p className={cn(
                    "font-black text-xl tracking-tight leading-none mb-1",
                    active ? "text-indigo-900 dark:text-indigo-100" : "text-slate-900 dark:text-white"
                )}>{title}</p>
                <p className="text-slate-500 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest">{description}</p>
            </div>
            {active && (
                <div className="absolute top-6 right-6 text-indigo-600">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white">
                      <Check size={18} />
                    </div>
                </div>
            )}
        </button>
    );
}
