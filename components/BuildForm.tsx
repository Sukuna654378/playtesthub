'use client';

import { useState } from 'react';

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
            const response = await fetch('/api/builds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', fontSize: '0.9rem' }}>
                    Version (e.g., v1.0.4) *
                </label>
                <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
            </div>
            <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', fontSize: '0.9rem' }}>
                    Download URL
                </label>
                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
            </div>
            <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', fontSize: '0.9rem' }}>
                    Release Notes
                </label>
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
            </div>
            {error && <div style={{ color: '#ef4444', fontSize: '0.85rem' }}>{error}</div>}
            <button
                type="submit"
                disabled={loading}
                style={{
                    background: '#111827',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1
                }}
            >
                {loading ? 'Adding...' : 'Add Build'}
            </button>
        </form>
    );
}
