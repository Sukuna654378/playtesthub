'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Layers, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  PlusCircle,
  Gamepad2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  UserCircle,
  BarChart3,
  Microscope
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabaseClient';
import { useUser, UserRole } from '@/lib/hooks/useUser';

interface SidebarProps {
  className?: string;
}

interface NavItem {
  name: string;
  href: string;
  icon: any;
  roles?: UserRole[];
}

const navItems: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['super_admin', 'admin', 'developer'] },
  { name: 'Visitor Admission', href: '/visitor', icon: ShieldCheck, roles: ['visitor'] },
  { name: 'Admin Panel', href: '/admin', icon: ShieldCheck, roles: ['admin', 'super_admin'] },
  { name: 'Games', href: '/tester', icon: Gamepad2, roles: ['tester'] },
  { name: 'Projects', href: '/project', icon: Layers, roles: ['developer'] },
  { name: 'Playtest', href: '/playtest', icon: Microscope, roles: ['tester', 'super_admin'] },
  { name: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['super_admin', 'admin', 'developer'] },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar({ className }: SidebarProps) {
  const { user } = useUser();
  const pathname = usePathname() || '';
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  const filteredNavItems = navItems.filter(item => 
    !item.roles || (user?.role && item.roles.includes(user.role))
  );

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-all duration-500",
          isMobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsMobileOpen(false)}
      />

      <button 
        className="lg:hidden fixed top-5 left-5 z-50 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X size={20} className="dark:text-white" /> : <Menu size={20} className="dark:text-white" />}
      </button>

      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) lg:static",
        isCollapsed ? "w-24" : "w-72",
        isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        className
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="h-24 flex items-center justify-between px-6 mb-4">
            {!isCollapsed && (
              <Link href="/" className="flex items-center gap-3 group">
                <div className="w-12 h-12 bg-transparent rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform overflow-hidden p-1">
                  <img src="/icon.png" alt="PlayTestHub Logo" className="w-full h-full object-contain drop-shadow-sm" />
                </div>
                <div className="flex flex-col">
                  <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white leading-none">PlayTestHub</span>
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">Version 2.0</span>
                </div>
              </Link>
            )}
            {isCollapsed && (
              <div className="w-12 h-12 bg-transparent rounded-2xl flex items-center justify-center mx-auto p-1 overflow-hidden hover:scale-110 transition-transform">
                <img src="/icon.png" alt="PlayTestHub Logo" className="w-full h-full object-contain drop-shadow-sm" />
              </div>
            )}
            
            {!isMobileOpen && (
              <button 
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="hidden lg:flex p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-indigo-600 transition-all"
              >
                {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              </button>
            )}
          </div>

          {/* User Profile Summary */}
          {!isCollapsed && user && (
            <div className="mx-4 mb-8 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                  <UserCircle size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-slate-900 dark:text-white truncate">{user.email?.split('@')[0]}</p>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={10} className="text-indigo-500" />
                    <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">{user.role}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
            {filteredNavItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href + '/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 group relative",
                    isActive 
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
                  )}
                >
                  <item.icon className={cn(
                    "transition-all duration-300",
                    isActive ? "text-white scale-110" : "text-slate-400 dark:text-slate-600 group-hover:text-indigo-500 group-hover:scale-110"
                  )} size={22} />
                  {!isCollapsed && <span className="font-black text-sm uppercase tracking-widest">{item.name}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-50 dark:border-slate-800">
            <button
              onClick={handleSignOut}
              className={cn(
                "flex items-center gap-4 w-full px-4 py-3.5 rounded-[20px] text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 transition-all group font-bold",
              )}
            >
              <LogOut className="text-slate-400 dark:text-slate-600 group-hover:text-rose-500 transition-all group-hover:-translate-x-1" size={22} />
              {!isCollapsed && <span>Sign Out System</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
