// lib/supabaseClient.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabase!: SupabaseClient;

if (url && anonKey) {
    supabase = createClient(url, anonKey);
} else {
    // Minimal stub client for dev without real Supabase
    // Only implement the methods your UI calls during dev
    supabase = {
        from: (table: string) => ({
            select: async () => ({ data: [], error: null }),
            insert: async (payload: any) => ({ data: payload, error: null }),
            update: async (payload: any) => ({ data: payload, error: null }),
            delete: async () => ({ data: [], error: null }),
        }),
        auth: {
            // minimal shapes if used
            user: () => null,
            signIn: async () => ({ data: null, error: null }),
            signInWithPassword: async () => ({ data: { session: null, user: null }, error: null }),
            getSession: async () => ({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
        },
    } as unknown as SupabaseClient;
}

if (typeof window !== 'undefined' && url && url.includes('localhost:3000')) {
    console.warn('WARNING: NEXT_PUBLIC_SUPABASE_URL appears to be pointing to your local Next.js server. It should point to your Supabase project URL (e.g., https://xyz.supabase.co).');
}

export default supabase;
