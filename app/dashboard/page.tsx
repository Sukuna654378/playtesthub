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
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <p style={{ fontSize: '1.25rem', color: '#6c757d' }}>Loading...</p>
                </div>
            </Layout>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <Layout>
            <div style={{ padding: '3rem 0' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '3rem'
                }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#111827', letterSpacing: '-0.02em' }}>
                            My Projects
                        </h1>
                        <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
                            Manage your games and review tester feedback.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowForm(!showForm)}
                        style={{
                            background: showForm ? '#f3f4f6' : '#111827',
                            color: showForm ? '#374151' : 'white',
                            border: 'none',
                            padding: '0.875rem 1.75rem',
                            borderRadius: '12px',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: showForm ? 'none' : '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}
                    >
                        {showForm ? 'Close Form' : '+ Create Project'}
                    </button>
                </div>

                {showForm && (
                    <div style={{
                        marginBottom: '3rem',
                        padding: '2.5rem',
                        background: 'white',
                        borderRadius: '24px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                        border: '1px solid #f3f4f6'
                    }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>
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
                    <div style={{
                        textAlign: 'center',
                        padding: '6rem 2rem',
                        background: 'white',
                        borderRadius: '24px',
                        border: '2px dashed #e5e7eb'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>📂</div>
                        <p style={{ fontSize: '1.25rem', color: '#4b5563', fontWeight: '500', marginBottom: '0.5rem' }}>
                            No projects yet
                        </p>
                        <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                            Create your first project to start collecting feedback.
                        </p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                        gap: '2rem'
                    }}>
                        {projects.map((project) => (
                            <Link
                                key={project.id}
                                href={`/project/${project.id}`}
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <div style={{
                                    padding: '2rem',
                                    background: 'white',
                                    borderRadius: '24px',
                                    border: '1px solid #f3f4f6',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    cursor: 'pointer',
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-8px)';
                                        e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '1rem'
                                    }}>
                                        <div style={{
                                            fontSize: '0.75rem',
                                            fontWeight: '700',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em',
                                            color: '#6366f1'
                                        }}>
                                            Project
                                        </div>
                                        <button 
                                            onClick={(e) => deleteProject(e, project.id)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#f87171',
                                                padding: '4px',
                                                cursor: 'pointer',
                                                opacity: 0.6,
                                                zIndex: 10
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.opacity = '1'}
                                            onMouseOut={(e) => e.currentTarget.style.opacity = '0.6'}
                                            title="Delete Project"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                    <h3 style={{
                                        fontSize: '1.35rem',
                                        fontWeight: '700',
                                        marginBottom: '0.75rem',
                                        color: '#111827'
                                    }}>
                                        {project.title}
                                    </h3>

                                    <p style={{
                                        color: '#4b5563',
                                        marginBottom: '2rem',
                                        lineHeight: '1.5',
                                        flex: 1
                                    }}>
                                        {project.description || 'No description provided.'}
                                    </p>

                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        fontSize: '0.875rem',
                                        fontWeight: '500',
                                        paddingTop: '1.5rem',
                                        borderTop: '1px solid #f3f4f6',
                                        color: '#6b7280'
                                    }}>
                                        <span style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '0.4rem',
                                            color: project.public ? '#10b981' : '#6b7280'
                                        }}>
                                            {project.public ? '🌐 Public' : '🔒 Private'}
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
