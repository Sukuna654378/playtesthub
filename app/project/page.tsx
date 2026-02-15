'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import ProjectForm from '@/components/ProjectForm';
import { useUser } from '@/lib/hooks/useUser';
import { supabase } from '@/lib/supabaseClient';
import { 
  Plus, 
  Trash2, 
  Folder, 
  Globe, 
  Lock as LockIcon, 
  Calendar, 
  ChevronRight,
  Loader2,
  FolderPlus,
  Search,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Project {
    id: string;
    title: string;
    description: string;
    public: boolean;
    created_at: string;
}

export default function ProjectsPage() {
    const { user, loading: userLoading } = useUser();
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!userLoading && !user) {
            router.push('/auth');
        }
    }, [user, userLoading, router]);

    useEffect(() => {
        if (user) {
            fetchProjects();
        }
    }, [user]);

    const fetchProjects = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch('/api/projects', {
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setProjects(data.projects || []);
            }
        } catch (err) {
            console.error('Error fetching projects:', err);
        } finally {
            setLoading(false);
        }
    };

    const deleteProject = async (e: React.MouseEvent, projectId: string) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!confirm('Are you sure you want to delete this project?')) return;
        
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`/api/projects/${projectId}`, { 
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`
                }
            });
            if (response.ok) {
                setProjects(projects.filter(p => p.id !== projectId));
            } else {
                alert('Failed to delete project');
            }
        } catch (err) {
            console.error('Error deleting project:', err);
        }
    };

    const filteredProjects = projects.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (userLoading || loading) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
                    <Loader2 className="animate-spin mb-4" size={32} />
                    <p className="text-lg font-medium">Loading your projects...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-8 py-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                            Project Workspace
                        </h1>
                        <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">
                            Forge your games. Manage builds and review tester feedback.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowForm(!showForm)}
                        className={cn(
                            "btn-primary gap-2 h-12 px-6 rounded-2xl",
                            showForm && "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-none hover:bg-slate-200"
                        )}
                    >
                        {showForm ? 'Cancel Creation' : (
                          <>
                            <Plus size={20} />
                            <span>New Project</span>
                          </>
                        )}
                    </button>
                </div>

                {/* Create Project Form */}
                {showForm && (
                    <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-8 shadow-2xl shadow-indigo-500/5 animate-in fade-in slide-in-from-top-6 duration-500">
                        <div className="flex items-center gap-4 mb-8">
                          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-none">
                            <Plus size={24} />
                          </div>
                          <div>
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Create New Project</h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-widest">Project Configuration</p>
                          </div>
                        </div>
                        <ProjectForm
                            ownerId={user!.id}
                            onSuccess={() => {
                                setShowForm(false);
                                fetchProjects();
                            }}
                        />
                    </div>
                )}

                {/* Search and Filters */}
                {projects.length > 0 && (
                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    <div className="relative flex-1 group w-full">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                      <input 
                        type="text" 
                        placeholder="Search projects..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none font-medium dark:text-white"
                      />
                    </div>
                    <button className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 hover:text-indigo-600 transition-colors">
                      <Filter size={20} />
                    </button>
                  </div>
                )}

                {/* Projects Grid */}
                {projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 px-6 bg-slate-50/50 dark:bg-slate-900/50 rounded-[40px] border-4 border-dashed border-slate-200 dark:border-slate-800 text-center">
                        <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-8 shadow-xl shadow-slate-200/50 dark:shadow-none translate-y-2 group">
                          <FolderPlus className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors" size={48} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                            Your workspace is empty
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-10 text-lg font-medium">
                            Every great game starts with a project. Create yours now and invite your internal testers.
                        </p>
                        <button 
                          onClick={() => setShowForm(true)}
                          className="btn-primary h-14 px-8 rounded-2xl text-lg font-bold shadow-xl shadow-indigo-200 dark:shadow-none"
                        >
                          Start Your First Project
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredProjects.map((project) => (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                className="group relative"
                            >
                                <div className="h-full bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-8 transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-indigo-500/10 group-hover:border-indigo-600/30 flex flex-col hover:-translate-y-1">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                          <Folder size={24} className="group-hover:scale-110 transition-transform" />
                                        </div>
                                        <button 
                                            onClick={(e) => deleteProject(e, project.id)}
                                            className="p-3 text-slate-300 dark:text-slate-700 hover:text-red-500 dark:hover:text-red-400 transition-colors translate-x-2 -translate-y-2"
                                            title="Archive Project"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                    
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 group-hover:text-indigo-600 transition-colors leading-tight">
                                        {project.title}
                                    </h3>
                                    <p className="text-slate-600 dark:text-slate-400 text-base font-medium line-clamp-2 flex-1 mb-8">
                                        {project.description || 'No roadmap or description provided yet.'}
                                    </p>

                                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                                        <div className="flex items-center gap-5">
                                          <div className={cn(
                                              "flex items-center gap-2 text-xs font-black uppercase tracking-widest",
                                              project.public ? "text-emerald-500" : "text-slate-400 dark:text-slate-600"
                                          )}>
                                              {project.public ? <Globe size={14} /> : <LockIcon size={14} />}
                                              <span>{project.public ? 'Public' : 'Dev-Only'}</span>
                                          </div>
                                          <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600 text-xs font-black uppercase tracking-widest">
                                              <Calendar size={14} />
                                              <span>{new Date(project.created_at).toLocaleDateString()}</span>
                                          </div>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                          <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}
