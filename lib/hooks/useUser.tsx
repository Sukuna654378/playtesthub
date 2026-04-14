'use client';

import { useUserContext } from '@/context/UserContext';
export type { UserRole, ExtendedUser } from '@/context/UserContext';

export function useUser() {
    const { user, session, loading, refreshUser } = useUserContext();
    return { user, session, loading, refreshUser };
}
