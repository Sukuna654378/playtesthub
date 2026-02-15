'use client';

import { useEffect, useState } from 'react';
import supabase from '@/lib/supabaseClient';
import type { User } from '@supabase/supabase-js';

export type UserRole = 'super_admin' | 'admin' | 'dev' | 'tester' | 'visitor';

export interface ExtendedUser extends User {
  role: UserRole;
}

export function useUser() {
    const [user, setUser] = useState<ExtendedUser | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchUserRole = async (baseUser: User | null): Promise<ExtendedUser | null> => {
        if (!baseUser) return null;
        
        try {
            const { data, error } = await supabase
                .from('users')
                .select('role')
                .eq('id', baseUser.id)
                .single();
            
            if (error || !data) {
                // Return user with default 'dev' role if no entry exists
                return { ...baseUser, role: 'dev' };
            }
            
            // Map DB 'developer' to UI 'dev' if necessary, or just use as is if aligned
            let role = data.role as UserRole;
            if (data.role === 'developer') role = 'dev';
            
            return { ...baseUser, role: role || 'dev' };
        } catch (e) {
            return { ...baseUser, role: 'dev' };
        }
    };

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            const baseUser = session?.user ?? null;
            if (baseUser) {
                fetchUserRole(baseUser).then(extendedUser => {
                    setUser(extendedUser);
                    setLoading(false);
                });
            } else {
                setUser(null);
                setLoading(false);
            }
        });

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, session) => {
            const baseUser = session?.user ?? null;
            if (baseUser) {
                const extendedUser = await fetchUserRole(baseUser);
                setUser(extendedUser);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    return { user, loading };
}
