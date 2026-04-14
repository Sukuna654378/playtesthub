'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import supabase from '@/lib/supabaseClient';
import type { User, Session } from '@supabase/supabase-js';

export type UserRole = 'super_admin' | 'admin' | 'developer' | 'dev' | 'tester' | 'visitor';

export interface ExtendedUser extends User {
    role: UserRole;
}

interface UserContextType {
    user: ExtendedUser | null;
    session: Session | null;
    loading: boolean;
    refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<ExtendedUser | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    /**
     * Fetch the user's role via the server-side API.
     * This uses supabaseAdmin on the server, bypassing any RLS policies on the users table.
     */
    const fetchUserRole = async (baseUser: User, token: string): Promise<ExtendedUser> => {
        // Force override for the admin email
        if (baseUser.email === 'adminplaytesthub@gmail.com') {
            return { ...baseUser, role: 'admin' };
        }

        try {
            const res = await fetch('/api/me/role', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                return { ...baseUser, role: (data.role || 'visitor') as UserRole };
            }
        } catch (e) {
            console.error('Error fetching role from server:', e);
        }

        return { ...baseUser, role: 'visitor' };
    };

    const refreshUser = async () => {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        const baseUser = currentSession?.user ?? null;
        const token = currentSession?.access_token ?? '';

        if (baseUser && token) {
            const extendedUser = await fetchUserRole(baseUser, token);
            setUser(extendedUser);
        } else {
            setUser(null);
        }
        setLoading(false);
    };

    useEffect(() => {
        refreshUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
            setSession(currentSession);
            const baseUser = currentSession?.user ?? null;
            const token = currentSession?.access_token ?? '';

            if (baseUser && token) {
                const extendedUser = await fetchUserRole(baseUser, token);
                setUser(extendedUser);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        // Re-check role when the tab becomes visible (e.g. admin approves in another tab)
        const handleVisibilityChange = async () => {
            if (document.visibilityState === 'visible') {
                await refreshUser();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            subscription.unsubscribe();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    return (
        <UserContext.Provider value={{ user, session, loading, refreshUser }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUserContext() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUserContext must be used within a UserProvider');
    }
    return context;
}
