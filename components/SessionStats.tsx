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
          <div key={i} className="h-32 bg-gray-200 rounded-lg dark:bg-gray-700"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Testers Count */}
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Testers</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.testers_count}</p>
        </div>

        {/* Average Rating */}
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Avg. Rating</p>
          <div className="flex items-baseline mt-1">
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {stats.average_rating.toFixed(1)}
            </p>
            <span className="text-gray-400 ml-1">/ 5</span>
          </div>
        </div>

        {/* Average Playtime */}
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Avg. Playtime</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
            {formatPlaytime(stats.average_playtime_seconds)}
          </p>
        </div>

        {/* Crash Rate */}
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Crash Rate</p>
          <p className={`text-3xl font-bold mt-1 ${stats.crash_rate > 5 ? 'text-red-500' : 'text-green-500'}`}>
            {(stats.crash_rate * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4">Rating Distribution</h3>
        <div className="space-y-3">
          {Object.entries(stats.rating_distribution)
            .sort((a, b) => Number(b[0]) - Number(a[0]))
            .map(([rating, count]) => {
              const percentage = (count / stats.testers_count) * 100;
              return (
                <div key={rating} className="flex items-center gap-4">
                  <span className="text-sm w-4">{rating}</span>
                  <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 w-8">{count}</span>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
