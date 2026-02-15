'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { 
  Type, 
  Calendar, 
  Clock, 
  Package, 
  PlusCircle, 
  AlertCircle,
  Link2
} from 'lucide-react';
import { cn } from '@/lib/utils';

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
                        'Authorization': `Bearer ${session?.access_token}`
                    }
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
                    'Authorization': `Bearer ${session?.access_token}`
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

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
                {/* Title Input */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Type size={16} className="text-slate-400 dark:text-slate-500" />
                        Session Title
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        placeholder="e.g. Beta Testing Phase 1"
                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none dark:text-white"
                    />
                </div>

                {/* Date Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <Calendar size={16} className="text-slate-400 dark:text-slate-500" />
                            Start Time
                        </label>
                        <input
                            type="datetime-local"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm dark:text-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <Clock size={16} className="text-slate-400 dark:text-slate-500" />
                            End Time
                        </label>
                        <input
                            type="datetime-local"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm dark:text-white"
                        />
                    </div>
                </div>

                {/* Build Selection */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Link2 size={16} className="text-slate-400 dark:text-slate-500" />
                        Link to Build
                    </label>
                    <div className="relative">
                      <select
                          value={selectedBuildId}
                          onChange={(e) => setSelectedBuildId(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none appearance-none text-sm dark:text-white"
                      >
                          <option value="">No build linked</option>
                          {builds.map((build) => (
                              <option key={build.id} value={build.id}>
                                  {build.version} ({new Date(build.created_at).toLocaleDateString()})
                              </option>
                          ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-slate-500">
                        <Package size={16} />
                      </div>
                    </div>
                    {builds.length === 0 && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1 mt-1 px-1">
                            <AlertCircle size={10} />
                            No builds available. Upload a build first to link it.
                        </p>
                    )}
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-bold animate-in fade-in slide-in-from-top-2">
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
                    Creating...
                  </>
                ) : (
                  <>
                    <PlusCircle size={18} />
                    Create Test Session
                  </>
                )}
            </button>
        </form>
    );
}
