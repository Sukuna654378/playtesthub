'use client';

import { useState } from 'react';

interface InsightData {
  summary: {
    health: string;
    biggest_issue: string;
    stability: string;
  };
  top_bugs: Array<{ 
    bug: string; 
    severity: string; 
    repro_steps: string; 
    suggested_fix: string 
  }>;
  action_items: Array<{ 
    priority: string; 
    task: string 
  }>;
  stats: {
    crash_rate: string;
    engagement_score: string;
    frustration_level: string;
  };
}

interface SessionInsightsProps {
  sessionId: string;
}

export default function SessionInsights({ sessionId }: SessionInsightsProps) {
  const [data, setData] = useState<{ insights: InsightData } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sessions/${sessionId}/insights`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to generate insights');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const insights = data?.insights;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">AI Engineering Analysis</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-black uppercase tracking-widest">Mistral Powered</p>
        </div>
        <button
          onClick={generateInsights}
          disabled={loading}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing Session...
            </span>
          ) : 'Run AI Technical Audit'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl text-sm flex items-center gap-3">
          <span>⚠️</span> {error}
        </div>
      )}

      {insights && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Crash Rate', value: insights.stats.crash_rate, icon: '📉' },
              { label: 'Engagement', value: `${insights.stats.engagement_score}/100`, icon: '🎮' },
              { label: 'Frustration', value: insights.stats.frustration_level, icon: '😤' }
            ].map((s, i) => (
              <div key={i} className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-xl">
                  {s.icon}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{s.label}</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white capitalize">{s.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Executive Summary */}
          <div className="p-6 bg-linear-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800/50">
            <h3 className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-4">Executive Briefing</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">HEALTH</p>
                <p className="text-slate-900 dark:text-slate-200 leading-relaxed font-medium">{insights.summary.health}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">CRITICAL BLOCKER</p>
                <p className="text-slate-900 dark:text-slate-200 leading-relaxed font-medium">{insights.summary.biggest_issue}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">STABILITY REPORT</p>
                <p className="text-slate-900 dark:text-slate-200 leading-relaxed font-medium">{insights.summary.stability}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Technical Bugs */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <span>🐛</span> Technical Debt & Bugs
              </h3>
              <div className="space-y-4">
                {insights.top_bugs.map((bug, i) => (
                  <div key={i} className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:border-red-200 dark:hover:border-red-900/50 transition-colors group">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                        {bug.bug}
                      </h4>
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${
                        bug.severity === 'high' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-orange-100 dark:bg-amber-900/30 text-orange-700 dark:text-amber-400'
                      }`}>
                        {bug.severity}
                      </span>
                    </div>
                    <div className="space-y-3 text-sm">
                      <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">Reproduction</p>
                        <p className="text-slate-600 dark:text-slate-300 italic">{bug.repro_steps}</p>
                      </div>
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                        <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase mb-1">Suggested Fix</p>
                        <p className="text-slate-700 dark:text-slate-200 font-medium">{bug.suggested_fix}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Implementation Sprint */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <span>🚀</span> Next Sprint (Action Items)
              </h3>
              <div className="space-y-3">
                {insights.action_items.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${
                      item.priority === 'high' ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white'
                    }`}>
                      {item.priority === 'high' ? 'A' : 'B'}
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-slate-100 font-semibold">{item.task}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">{item.priority} Priority</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
