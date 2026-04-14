'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useUser } from '@/lib/hooks/useUser';
import {
    Gamepad2, Search, Loader2, PlayCircle, Star,
    Clock, Users, Filter, ChevronDown, ExternalLink, Zap, TrendingUp
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { cn } from '@/lib/utils';
import Link from 'next/link';
const GENRES = ['All', 'Action', 'RPG', 'Puzzle', 'Platformer', 'Strategy', 'Horror', 'Simulation', 'Other'];

export default function TesterDashboard() {
    const { user, loading } = useUser();
    const [projects, setProjects] = useState<any[]>([]);
    const [filtered, setFiltered] = useState<any[]>([]);
    const [fetching, setFetching] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('All');
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        if (!loading && user) fetchPublicProjects();
    }, [user, loading]);

    useEffect(() => {
        let result = projects;
        if (search.trim()) {
            result = result.filter(p =>
                p.title?.toLowerCase().includes(search.toLowerCase()) ||
                p.description?.toLowerCase().includes(search.toLowerCase())
            );
        }
        setFiltered(result);
    }, [search, projects]);

    const fetchPublicProjects = async () => {
        try {
            const { data } = await supabase
                .from('projects')
                .select('*, users!owner_id(email)')
                .eq('public', true)
                .order('created_at', { ascending: false });
            if (data) {
                setProjects(data);
                setFiltered(data);
            }
        } catch (error) {
            console.error('Error fetching games:', error);
        } finally {
            setFetching(false);
        }
    };

    if (loading || fetching) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <Loader2 className="animate-spin text-rose-500" size={40} />
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Loading available games...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-8 py-6">

                {/* Header */}
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-rose-600 via-rose-700 to-pink-800 p-8 md:p-12 text-white">
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-400 rounded-full blur-3xl" />
                    </div>
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-sm font-bold mb-4 border border-white/20">
                            <Gamepad2 size={14} />
                            Tester Portal
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3">Game Discovery Center</h1>
                        <p className="text-rose-100 max-w-2xl">
                            Browse publicly available games posted by developers. Pick a build, playtest it, and submit your feedback to help them ship better games.
                        </p>
                        <div className="flex flex-wrap gap-6 mt-8">
                            {[
                                { icon: <TrendingUp size={16} />, label: `${projects.length} Games Available` },
                                { icon: <Zap size={16} />, label: 'New builds added daily' },
                                { icon: <Star size={16} />, label: 'Your feedback shapes the final product' },
                            ].map(s => (
                                <div key={s.label} className="flex items-center gap-2 text-sm text-rose-100 font-semibold">
                                    {s.icon} {s.label}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-rose-500 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Find your next challenge..."
                            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-rose-500 outline-none transition-all shadow-sm dark:shadow-none dark:text-white dark:placeholder-slate-500 font-medium"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all border",
                            showFilters 
                                ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:text-slate-900 dark:border-white" 
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-rose-500 dark:hover:border-rose-500"
                        )}
                    >
                        <Filter size={18} />
                        Filters
                        <ChevronDown size={16} className={cn("transition-transform duration-300", showFilters && "rotate-180")} />
                    </button>
                </div>

                {/* Genre Filter Pills */}
                {showFilters && (
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 animate-in fade-in slide-in-from-top-4 shadow-xl shadow-slate-100/50 dark:shadow-none">
                        <div className="flex flex-wrap gap-2">
                            {GENRES.map(genre => (
                                <button
                                    key={genre}
                                    onClick={() => setSelectedGenre(genre)}
                                    className={cn(
                                        "px-5 py-2 rounded-xl text-sm font-black transition-all border",
                                        selectedGenre === genre
                                            ? "bg-rose-600 border-rose-600 text-white shadow-lg shadow-rose-200 dark:shadow-none"
                                            : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-rose-500 dark:hover:border-rose-500 hover:text-rose-600"
                                    )}
                                >
                                    {genre}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Results count */}
                <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                        {filtered.length} game{filtered.length !== 1 ? 's' : ''} found
                    </p>
                </div>

                {/* Game Grid */}
                {filtered.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-16 text-center">
                        <Gamepad2 size={56} className="text-slate-200 dark:text-slate-700 mx-auto mb-5" />
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                            {search ? 'No games match your search' : 'No Games Available Yet'}
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400">
                            {search ? 'Try a different keyword.' : 'Developers haven\'t posted any public games yet. Check back soon!'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map(project => (
                            <GameCard key={project.id} project={project} />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}

function GameCard({ project }: { project: any }) {
    return (
        <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-xl shadow-slate-100/50 dark:shadow-none hover:border-rose-500 transition-all duration-300 group">
            <div className="h-48 bg-slate-100 dark:bg-slate-800 relative group-hover:scale-105 transition-transform duration-500">
                <div className="absolute inset-0 bg-linear-to-br from-indigo-500/10 to-violet-500/10 mix-blend-overlay" />
                <div className="absolute inset-0 flex items-center justify-center opacity-40">
                    <Gamepad2 size={64} className="text-slate-400 dark:text-slate-600" />
                </div>
                <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-3 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-indigo-600 border border-indigo-100 dark:border-indigo-900/50">
                        Alpha v0.1
                    </span>
                </div>
            </div>
            
            <div className="p-8 space-y-6">
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Action RPG</span>
                        <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
                            <Users size={12} />
                            <span className="text-[10px] font-bold">128 Testers</span>
                        </div>
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight group-hover:text-rose-600 transition-colors">
                        {project.title}
                    </h3>
                </div>

                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed h-10">
                    {project.description || 'No description provided for this game yet.'}
                </p>

                <Link 
                    href={`/project/${project.id}`}
                    className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold hover:bg-rose-600 dark:hover:bg-rose-500 transition-all flex items-center justify-center gap-2 group/btn"
                >
                    <PlayCircle size={18} className="group-hover/btn:scale-110 transition-transform" />
                    Playtest This Game
                    <ExternalLink size={14} className="opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                </Link>
            </div>
        </div>
    );
}
