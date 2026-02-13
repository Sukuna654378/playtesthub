'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface ProjectFormProps {
    onSuccess?: () => void;
    ownerId: string;
}

export default function ProjectForm({ onSuccess, ownerId }: ProjectFormProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch('/api/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                body: JSON.stringify({
                    title,
                    description,
                    public: isPublic,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to create project');
            }

            setTitle('');
            setDescription('');
            setIsPublic(false);
            onSuccess?.();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
                <label className="block mb-1.5 font-medium text-sm text-foreground">
                    Project Title *
                </label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-input bg-background text-foreground rounded-xl text-sm outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all"
                />
            </div>

            <div>
                <label className="block mb-1.5 font-medium text-sm text-foreground">
                    Description
                </label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 border border-input bg-background text-foreground rounded-xl text-sm outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all resize-y"
                />
            </div>

            <div className="flex items-center gap-3">
                <input
                    type="checkbox"
                    id="public"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="w-5 h-5 rounded accent-primary"
                />
                <label htmlFor="public" className="font-medium text-sm text-foreground">
                    Public Project
                </label>
            </div>

            {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm">
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className="bg-primary text-primary-foreground border-none py-3 px-6 rounded-xl text-sm font-semibold cursor-pointer shadow-lg shadow-primary/20 hover:-translate-y-0.5 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
            >
                {loading ? 'Creating...' : 'Create Project'}
            </button>
        </form>
    );
}
