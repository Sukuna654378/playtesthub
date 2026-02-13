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

    const inputClasses = "w-full px-4 py-3 border border-input bg-background text-foreground rounded-xl text-sm outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all";

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
                <label className="block mb-1.5 font-medium text-sm text-foreground">
                    Your Email *
                </label>
                <input
                    type="email"
                    value={testerEmail}
                    onChange={(e) => setTesterEmail(e.target.value)}
                    required
                    placeholder="tester@example.com"
                    className={`${inputClasses} placeholder:text-muted-foreground/50`}
                />
            </div>

            <div>
                <label className="block mb-2 font-medium text-sm text-foreground">
                    Overall Rating: <span className="text-primary font-bold">{rating}/5</span>
                </label>
                <input
                    type="range"
                    min="1"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(parseInt(e.target.value))}
                    className="w-full accent-primary"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Poor</span>
                    <span>Excellent</span>
                </div>
            </div>

            <div>
                <label className="block mb-1.5 font-medium text-sm text-foreground">
                    Comments & Feedback
                </label>
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience, bugs found, or suggestions..."
                    rows={6}
                    className={`${inputClasses} resize-y placeholder:text-muted-foreground/50`}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block mb-1.5 font-medium text-sm text-foreground">
                        Playtime (minutes)
                    </label>
                    <input
                        type="number"
                        min="0"
                        value={Math.round(playtimeSeconds / 60)}
                        onChange={(e) => setPlaytimeSeconds(parseInt(e.target.value) * 60)}
                        className={inputClasses}
                    />
                </div>
                <div>
                    <label className="block mb-1.5 font-medium text-sm text-foreground">
                        Crashes Encountered
                    </label>
                    <input
                        type="number"
                        min="0"
                        value={crashCount}
                        onChange={(e) => setCrashCount(parseInt(e.target.value))}
                        className={inputClasses}
                    />
                </div>
            </div>

            {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm">
                    {error}
                </div>
            )}

            {success && (
                <div className="p-3 bg-success/10 border border-success/20 rounded-xl text-success text-sm font-medium">
                    Thank you! Your feedback has been submitted successfully.
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className="bg-primary text-primary-foreground border-none py-3 px-6 rounded-xl text-sm font-semibold cursor-pointer shadow-lg shadow-primary/20 hover:-translate-y-0.5 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
            >
                {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
        </form>
    );
}
