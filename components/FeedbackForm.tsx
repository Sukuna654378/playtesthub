'use client';

import { useState } from 'react';

interface FeedbackFormProps {
    sessionToken: string;
    onSuccess?: () => void;
}

export default function FeedbackForm({ sessionToken, onSuccess }: FeedbackFormProps) {
    const [testerEmail, setTesterEmail] = useState('');
    const [rating, setRating] = useState<number>(3);
    const [comment, setComment] = useState('');
    const [playtimeSeconds, setPlaytimeSeconds] = useState<number>(0);
    const [crashCount, setCrashCount] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const response = await fetch('/api/feedback/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_token: sessionToken,
                    tester_email: testerEmail,
                    rating,
                    comment,
                    playtime_seconds: playtimeSeconds,
                    crash_count: crashCount,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to submit feedback');
            }

            setSuccess(true);
            setComment('');
            onSuccess?.();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Your Email *
                </label>
                <input
                    type="email"
                    value={testerEmail}
                    onChange={(e) => setTesterEmail(e.target.value)}
                    required
                    placeholder="tester@example.com"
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
                    Overall Rating: {rating}/5
                </label>
                <input
                    type="range"
                    min="1"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(parseInt(e.target.value))}
                    style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#666', marginTop: '0.25rem' }}>
                    <span>Poor</span>
                    <span>Excellent</span>
                </div>
            </div>

            <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Comments & Feedback
                </label>
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience, bugs found, or suggestions..."
                    rows={6}
                    style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '1rem',
                        resize: 'vertical'
                    }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Playtime (minutes)
                    </label>
                    <input
                        type="number"
                        min="0"
                        value={Math.round(playtimeSeconds / 60)}
                        onChange={(e) => setPlaytimeSeconds(parseInt(e.target.value) * 60)}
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
                        Crashes Encountered
                    </label>
                    <input
                        type="number"
                        min="0"
                        value={crashCount}
                        onChange={(e) => setCrashCount(parseInt(e.target.value))}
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

            {error && (
                <div style={{ padding: '0.75rem', background: '#fee', border: '1px solid #fcc', borderRadius: '4px', color: '#c00' }}>
                    {error}
                </div>
            )}

            {success && (
                <div style={{ padding: '0.75rem', background: '#efe', border: '1px solid #cfc', borderRadius: '4px', color: '#060' }}>
                    Thank you! Your feedback has been submitted successfully.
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
                {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
        </form>
    );
}
