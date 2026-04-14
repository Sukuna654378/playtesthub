'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { useUser } from '@/lib/hooks/useUser';
import { supabase } from '@/lib/supabaseClient';
import Sidebar from './Sidebar';
import ThemeToggle from './ThemeToggle';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const { user } = useUser();
    const router = useRouter();
    const pathname = usePathname() || '';
    const isLanding = pathname === '/';
    const isAuth = pathname.startsWith('/auth') || pathname.startsWith('/login');

    useEffect(() => {
        if (!user) return;
        
        // Strict role guards
        if (pathname.startsWith('/dashboard') || pathname.startsWith('/analytics')) {
            if (user.role === 'visitor') router.push('/visitor');
            else if (user.role === 'tester') router.push('/tester');
        }
        
        if (pathname.startsWith('/project')) {
            if (user.role === 'visitor') router.push('/visitor');
            // Allow testers to access individual project pages, but maybe not the projects index
            if (user.role === 'tester' && pathname === '/project') router.push('/tester');
        }
        
        if (pathname.startsWith('/tester')) {
            if (user.role === 'visitor') router.push('/visitor');
            else if (user.role !== 'tester' && user.role !== 'super_admin' && user.role !== 'admin') router.push('/dashboard');
        }

        if (pathname.startsWith('/visitor')) {
            if (user.role !== 'visitor') router.push('/dashboard'); // Prevent approved users from re-applying
        }

        if (pathname.startsWith('/admin')) {
            if (user.role !== 'admin' && user.role !== 'super_admin') router.push('/dashboard');
        }
    }, [pathname, user, router]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.href = '/';
    };

    if (isLanding) {
        return (
            <div className="min-h-screen bg-white dark:bg-slate-950">
                <header className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
                    <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                        <Link href="/" className="text-2xl font-extrabold bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                            PlayTestHub
                        </Link>
                        <div className="flex items-center gap-4">
                            <ThemeToggle />
                            {user ? (
                                <Link href="/dashboard" className="btn-primary">
                                    Dashboard
                                </Link>
                            ) : null}
                        </div>
                    </nav>
                </header>
                <main className="pt-16">
                    {children}
                </main>
                <footer className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto text-center">
                        <p className="text-slate-500 dark:text-slate-400 font-medium">&copy; 2026 PlayTestHub</p>
                        <p className="text-slate-400 dark:text-slate-500 mt-2 font-black uppercase tracking-tighter text-[10px]">Built for developers. Powered by Mistral AI.</p>
                    </div>
                </footer>
            </div>
        );
    }

    if (isAuth) {
        return <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">{children}</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
            {user && <Sidebar />}
            <main className={cn(
                "flex-1 flex flex-col min-w-0 transition-all duration-300",
                user ? "p-4 md:p-8" : "w-full"
            )}>
                <div className="max-w-7xl mx-auto w-full">
                    {children}
                </div>
            </main>
        </div>
    );
}
