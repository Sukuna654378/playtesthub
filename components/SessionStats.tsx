'use client';

import { useEffect, useState } from 'react';

interface Stats {
  testers_count: number;
  average_rating: number;
  rating_distribution: Record<string, number>;
  average_playtime_seconds: number;
  crash_rate: number;
}

interface SessionStatsProps {
  sessionId: string;
}

export default function SessionStats({ sessionId }: SessionStatsProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch(`/api/sessions/${sessionId}/stats`);
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.ok ? await response.json() : null;
        if (!data) throw new Error('No data found');
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    if (sessionId) {
      fetchStats();
    }
  }, [sessionId]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-xl"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-sm">
        Error: {error}
      </div>
    );
  }

  if (!stats) return null;

  const formatPlaytime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 bg-card rounded-xl border border-border">
          <p className="text-sm font-medium text-muted-foreground">Total Testers</p>
          <p className="text-3xl font-bold text-card-foreground mt-1">{stats.testers_count}</p>
        </div>

        <div className="p-6 bg-card rounded-xl border border-border">
          <p className="text-sm font-medium text-muted-foreground">Avg. Rating</p>
          <div className="flex items-baseline mt-1">
            <p className="text-3xl font-bold text-card-foreground">
              {stats.average_rating.toFixed(1)}
            </p>
            <span className="text-muted-foreground ml-1">/ 5</span>
          </div>
        </div>

        <div className="p-6 bg-card rounded-xl border border-border">
          <p className="text-sm font-medium text-muted-foreground">Avg. Playtime</p>
          <p className="text-3xl font-bold text-card-foreground mt-1">
            {formatPlaytime(stats.average_playtime_seconds)}
          </p>
        </div>

        <div className="p-6 bg-card rounded-xl border border-border">
          <p className="text-sm font-medium text-muted-foreground">Crash Rate</p>
          <p className={`text-3xl font-bold mt-1 ${stats.crash_rate > 5 ? 'text-destructive' : 'text-success'}`}>
            {(stats.crash_rate * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="p-6 bg-card rounded-xl border border-border">
        <h3 className="text-sm font-medium text-muted-foreground mb-4">Rating Distribution</h3>
        <div className="flex flex-col gap-3">
          {Object.entries(stats.rating_distribution)
            .sort((a, b) => Number(b[0]) - Number(a[0]))
            .map(([rating, count]) => {
              const percentage = (count / stats.testers_count) * 100;
              return (
                <div key={rating} className="flex items-center gap-4">
                  <span className="text-sm text-foreground w-4">{rating}</span>
                  <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-8">{count}</span>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
