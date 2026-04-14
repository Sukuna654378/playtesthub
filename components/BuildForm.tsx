'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useUser } from '@/lib/hooks/useUser';
import { 
  PlusCircle, 
  Tag, 
  Link as LinkIcon, 
  FileText, 
  AlertCircle 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BuildFormProps {
    projectId: string;
    onSuccess?: (build: any) => void;
}

export default function BuildForm({ projectId, onSuccess }: BuildFormProps) {
    const { session } = useUser();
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
            const response = await fetch('/api/builds', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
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

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
                {/* Version Input */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Tag size={16} className="text-slate-400 dark:text-slate-500" />
                        Build Version
                    </label>
                    <input
                        type="text"
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        required
                        placeholder="e.g. v1.0.4-beta"
                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none dark:text-white"
                    />
                </div>

                {/* Download URL Input */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <LinkIcon size={16} className="text-slate-400 dark:text-slate-500" />
                        Download URL
                    </label>
                    <input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://storage.google.com/your-game-build"
                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm dark:text-white"
                    />
                </div>

                {/* Release Notes Input */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <FileText size={16} className="text-slate-400 dark:text-slate-500" />
                        Release Notes
                    </label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        placeholder="What's new in this build? Any specific areas for testing?"
                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none text-sm dark:text-white"
                    />
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold animate-in fade-in slide-in-from-top-2">
                    <AlertCircle size={14} className="shrink-0" />
                    <p>{error}</p>
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:translate-y-0"
            >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <PlusCircle size={18} />
                    Add New Build
                  </>
                )}
            </button>
        </form>
    );
}
