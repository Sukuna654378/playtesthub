'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface SessionFormProps {
    projectId: string;
    onSuccess?: (sessionData: any) => void;
}

export default function SessionForm({ projectId, onSuccess }: SessionFormProps) {
    const [title, setTitle] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [builds, setBuilds] = useState<any[]>([]);
    const [selectedBuildId, setSelectedBuildId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchBuilds = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                const response = await fetch(`/api/builds?project_id=${projectId}`, {
                    headers: {
                        'Authorization': `Bearer ${session?.access_token}`,
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    setBuilds(data.builds || []);
                    if (data.builds?.length > 0) {
                        setSelectedBuildId(data.builds[0].id);
                    }
                }
            } catch (err) {
                console.error('Error fetching builds:', err);
            }
        };

        fetchBuilds();
    }, [projectId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch('/api/sessions/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`,
                },
                body: JSON.stringify({
                    project_id: projectId,
                    title,
                    start_time: startTime || null,
                    end_time: endTime || null,
                    build_id: selectedBuildId || null,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to create session');
            }

            const data = await response.json();
            setTitle('');
            setStartTime('');
            setEndTime('');
            onSuccess?.(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full px-4 py-3 border border-input bg-background text-foreground rounded-xl text-sm outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all";

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
                <label className="block mb-1.5 font-medium text-sm text-foreground">
                    Session Title *
                </label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="e.g., Alpha Testing Round 1"
                    className={`${inputClasses} placeholder:text-muted-foreground/50`}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block mb-1.5 font-medium text-sm text-foreground">
                        Start Time
                    </label>
                    <input
                        type="datetime-local"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className={inputClasses}
                    />
                </div>
                <div>
                    <label className="block mb-1.5 font-medium text-sm text-foreground">
                        End Time
                    </label>
                    <input
                        type="datetime-local"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className={inputClasses}
                    />
                </div>
            </div>

            <div>
                <label className="block mb-1.5 font-medium text-sm text-foreground">
                    Linked Build
                </label>
                <select
                    value={selectedBuildId}
                    onChange={(e) => setSelectedBuildId(e.target.value)}
                    className={inputClasses}
                >
                    <option value="">No build linked</option>
                    {builds.map((build) => (
                        <option key={build.id} value={build.id}>
                            {build.version} ({new Date(build.created_at).toLocaleDateString()})
                        </option>
                    ))}
                </select>
                {builds.length === 0 && (
                    <p className="text-xs text-muted-foreground mt-1.5">
                        No builds available. Create a build first to link it to this session.
                    </p>
                )}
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
                {loading ? 'Creating...' : 'Create Session'}
            </button>
        </form>
    );
}
