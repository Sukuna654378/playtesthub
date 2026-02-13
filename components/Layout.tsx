'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { useUser } from '@/lib/hooks/useUser';
import supabase from '@/lib/supabaseClient';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const { user } = useUser();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.href = '/';
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
                <nav className="flex justify-between items-center max-w-7xl mx-auto px-6 py-4">
                    <Link
                        href="/"
                        className="text-2xl font-extrabold tracking-tight text-primary hover:opacity-80 transition-opacity"
                    >
                        PlayTestHub
                    </Link>
                    <div className="flex items-center gap-6">
                        {user ? (
                            <>
                                <Link
                                    href="/dashboard"
                                    className="text-muted-foreground hover:text-foreground font-medium text-sm transition-colors"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/settings"
                                    className="text-muted-foreground hover:text-foreground font-medium text-sm transition-colors"
                                >
                                    Settings
                                </Link>
                                <button
                                    onClick={handleSignOut}
                                    className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-4 py-2 rounded-lg cursor-pointer font-semibold text-sm transition-colors border-none"
                                >
                                    Sign Out
                                </button>
                            </>
                        ) : (
                            <Link
                                href="/auth"
                                className="text-primary hover:text-primary/80 font-semibold text-sm transition-colors"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>
                </nav>
            </header>

            <main className="flex-1 px-6 py-8 max-w-7xl mx-auto w-full">
                {children}
            </main>

            <footer className="bg-card border-t border-border py-8 px-6 text-center text-muted-foreground">
                <div className="max-w-7xl mx-auto">
                    <p className="font-medium text-sm">
                        &copy; 2026 PlayTestHub
                    </p>
                    <p className="text-xs mt-1">
                        Built for developers. Powered by Phi-3 Mini.
                    </p>
                </div>
            </footer>
        </div>
    );
}
