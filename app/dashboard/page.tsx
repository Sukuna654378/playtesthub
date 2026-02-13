'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Layout from '@/components/Layout';
import ProjectForm from '@/components/ProjectForm';
import { useUser } from '@/lib/hooks/useUser';
import { supabase } from '@/lib/supabaseClient';

interface Project {
    id: string;
    title: string;
    description: string;
    public: boolean;
    created_at: string;
}

export default function DashboardPage() {
    const { user, loading: userLoading } = useUser();
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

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

    if (userLoading || loading) {
        return (
            <Layout>
                <div className="text-center py-16">
                    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading your projects...</p>
                </div>
            </Layout>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <Layout>
            <div className="py-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">
                            My Projects
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Manage your games and review tester feedback.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowForm(!showForm)}
                        className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                            showForm
                                ? 'bg-secondary text-secondary-foreground'
                                : 'bg-foreground text-background shadow-lg hover:opacity-90'
                        }`}
                    >
                        {showForm ? 'Close Form' : '+ Create Project'}
                    </button>
                </div>

                {showForm && (
                    <div className="mb-10 p-8 bg-card rounded-2xl border border-border shadow-sm">
                        <h2 className="text-xl font-bold text-card-foreground mb-6">
                            New Project Details
                        </h2>
                        <ProjectForm
                            ownerId={user.id}
                            onSuccess={() => {
                                setShowForm(false);
                                fetchProjects();
                            }}
                        />
                    </div>
                )}

                {projects.length === 0 ? (
                    <div className="text-center py-24 bg-card rounded-2xl border-2 border-dashed border-border">
                        <svg className="w-16 h-16 mx-auto text-muted-foreground/40 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
                        </svg>
                        <p className="text-lg text-muted-foreground font-medium mb-1">
                            No projects yet
                        </p>
                        <p className="text-muted-foreground text-sm">
                            Create your first project to start collecting feedback.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                className="no-underline text-inherit"
                            >
                                <div className="group p-6 bg-card rounded-2xl border border-border hover:border-primary/30 hover:shadow-lg hover:-translate-y-2 transition-all duration-300 h-full flex flex-col">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs font-bold uppercase tracking-widest text-primary">
                                            Project
                                        </span>
                                        <button
                                            onClick={(e) => deleteProject(e, project.id)}
                                            className="text-destructive/60 hover:text-destructive bg-transparent border-none p-1 cursor-pointer transition-colors"
                                            title="Delete Project"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                    <h3 className="text-xl font-bold text-card-foreground mb-2 group-hover:text-primary transition-colors">
                                        {project.title}
                                    </h3>
                                    <p className="text-muted-foreground text-sm mb-6 flex-1 leading-relaxed">
                                        {project.description || 'No description provided.'}
                                    </p>
                                    <div className="flex justify-between items-center text-xs font-medium pt-4 border-t border-border text-muted-foreground">
                                        <span className={`flex items-center gap-1.5 ${project.public ? 'text-success' : ''}`}>
                                            {project.public ? (
                                                <>
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                                    </svg>
                                                    Public
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                    </svg>
                                                    Private
                                                </>
                                            )}
                                        </span>
                                        <span>
                                            {new Date(project.created_at).toLocaleDateString()}
                                        </span>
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
