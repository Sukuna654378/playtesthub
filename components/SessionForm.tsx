'use client';

import { useState, useEffect } from 'react';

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
                const response = await fetch(`/api/builds?project_id=${projectId}`);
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
            const response = await fetch('/api/sessions/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Session Title *
                </label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="e.g., Alpha Testing Round 1"
                    style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '1rem'
                    }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Start Time
                    </label>
                    <input
                        type="datetime-local"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.5rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            fontSize: '1rem'
                        }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        End Time
                    </label>
                    <input
                        type="datetime-local"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.5rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            fontSize: '1rem'
                        }}
                    />
                </div>
            </div>

            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Linked Build
                </label>
                <select
                    value={selectedBuildId}
                    onChange={(e) => setSelectedBuildId(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '1rem',
                        background: 'white'
                    }}
                >
                    <option value="">No build linked</option>
                    {builds.map((build) => (
                        <option key={build.id} value={build.id}>
                            {build.version} ({new Date(build.created_at).toLocaleDateString()})
                        </option>
                    ))}
                </select>
                {builds.length === 0 && (
                    <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.4rem' }}>
                        No builds available. Create a build first to link it to this session.
                    </p>
                )}
            </div>

            {error && (
                <div style={{ padding: '0.75rem', background: '#fee', border: '1px solid #fcc', borderRadius: '4px', color: '#c00' }}>
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    fontWeight: '500',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1
                }}
            >
                {loading ? 'Creating...' : 'Create Session'}
            </button>
        </form>
    );
}
