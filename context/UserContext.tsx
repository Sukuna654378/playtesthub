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

    const fetchUserRole = async (baseUser: User | null): Promise<ExtendedUser | null> => {
        if (!baseUser) return null;
        try {
            const { data, error } = await supabase
                .from('users')
                .select('role')
                .eq('id', baseUser.id)
                .single();
            
            const role = (data?.role || 'developer') as UserRole;
            return { ...baseUser, role };
        } catch (e) {
            console.error('Error fetching role:', e);
            return { ...baseUser, role: 'developer' };
        }
    };

    const refreshUser = async () => {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        const baseUser = currentSession?.user ?? null;
        if (baseUser) {
            const extendedUser = await fetchUserRole(baseUser);
            setUser(extendedUser);
        } else {
            setUser(null);
        }
        setLoading(false);
    };

    useEffect(() => {
        refreshUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
            console.log('Auth state changed:', event);
            setSession(currentSession);
            const baseUser = currentSession?.user ?? null;
            if (baseUser) {
                const extendedUser = await fetchUserRole(baseUser);
                setUser(extendedUser);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => {
            subscription.unsubscribe();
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
