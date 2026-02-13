'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface BuildFormProps {
    projectId: string;
    onSuccess?: (build: any) => void;
}

export default function BuildForm({ projectId, onSuccess }: BuildFormProps) {
    const [version, setVersion] = useState('');
    const [url, setUrl] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch('/api/builds', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`,
                },
                body: JSON.stringify({
                    project_id: projectId,
                    version,
                    download_url: url,
                    notes
                }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to add build');

            setVersion('');
            setUrl('');
            setNotes('');
            onSuccess?.(data.build);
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
                <label className="block mb-1.5 font-semibold text-sm text-foreground">
                    Version (e.g., v1.0.4) *
                </label>
                <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    required
                    className={inputClasses}
                />
            </div>
            <div>
                <label className="block mb-1.5 font-semibold text-sm text-foreground">
                    Download URL
                </label>
                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                    className={`${inputClasses} placeholder:text-muted-foreground/50`}
                />
            </div>
            <div>
                <label className="block mb-1.5 font-semibold text-sm text-foreground">
                    Release Notes
                </label>
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className={`${inputClasses} resize-y`}
                />
            </div>
            {error && (
                <div className="text-destructive text-sm">{error}</div>
            )}
            <button
                type="submit"
                disabled={loading}
                className="bg-foreground text-background border-none py-3 rounded-xl font-semibold text-sm cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? 'Adding...' : 'Add Build'}
            </button>
        </form>
    );
}
