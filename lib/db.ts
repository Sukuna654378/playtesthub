import supabase from './supabaseClient';

export type User = {
    id: string;
    email: string;
    role: 'developer' | 'tester' | 'admin';
    created_at: string;
    updated_at: string;
};

export type Project = {
    id: string;
    owner_id: string;
    title: string;
    description?: string;
    created_at: string;
    updated_at: string;
};

export type Build = {
    id: string;
    project_id: string;
    version: string;
    platform?: string;
    upload_url?: string;
    metadata?: Record<string, any>;
    created_at: string;
};

export type Session = {
    id: string;
    build_id: string;
    token: string;
    status: 'active' | 'completed' | 'cancelled';
    max_testers?: number;
    expires_at?: string;
    created_at: string;
    updated_at: string;
};

export type Tester = {
    id: string;
    session_id: string;
    user_id?: string;
    anonymous_id?: string;
    joined_at: string;
};

export type Feedback = {
    id: string;
    session_id: string;
    tester_id?: string;
    type?: 'bug' | 'suggestion' | 'comment';
    content: string;
    metadata?: Record<string, any>;
    created_at: string;
};

export type Summary = {
    id: string;
    session_id: string;
    summary_text?: string;
    generated_at: string;
    metadata?: Record<string, any>;
};

// Query helpers
export const db = {
    async getProjects(userId: string): Promise<Project[]> {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('owner_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    async getProject(projectId: string): Promise<Project | null> {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('id', projectId)
            .single();

        if (error) throw error;
        return data;
    },

    async createProject(ownerId: string, title: string, description?: string): Promise<Project> {
        const { data, error } = await supabase
            .from('projects')
            .insert({ owner_id: ownerId, title, description })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async getBuilds(projectId: string): Promise<Build[]> {
        const { data, error } = await supabase
            .from('builds')
            .select('*')
            .eq('project_id', projectId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    async getSession(token: string): Promise<Session | null> {
        const { data, error } = await supabase
            .from('sessions')
            .select('*')
            .eq('token', token)
            .single();

        if (error) throw error;
        return data;
    },

    async getFeedback(sessionId: string): Promise<Feedback[]> {
        const { data, error } = await supabase
            .from('feedback')
            .select('*')
            .eq('session_id', sessionId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    async submitFeedback(
        sessionId: string,
        testerId: string | undefined,
        type: 'bug' | 'suggestion' | 'comment',
        content: string
    ): Promise<Feedback> {
        const { data, error } = await supabase
            .from('feedback')
            .insert({ session_id: sessionId, tester_id: testerId, type, content })
            .select()
            .single();

        if (error) throw error;
        return data;
    },
};
