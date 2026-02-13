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
    suggested_fix: string;
  }>;
  action_items: Array<{
    priority: string;
    task: string;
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
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">AI Engineering Analysis</h2>
          <p className="text-muted-foreground text-sm">Powered by Phi-3 Mini</p>
        </div>
        <button
          onClick={generateInsights}
          disabled={loading}
          className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold transition-all active:scale-95 border-none cursor-pointer"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing Session...
            </span>
          ) : 'Run AI Technical Audit'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      {insights && (
        <div className="flex flex-col gap-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Crash Rate', value: insights.stats.crash_rate },
              { label: 'Engagement', value: `${insights.stats.engagement_score}/100` },
              { label: 'Frustration', value: insights.stats.frustration_level },
            ].map((s, i) => (
              <div key={i} className="p-4 bg-card rounded-2xl border border-border flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                  <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{s.label}</p>
                  <p className="text-lg font-bold text-card-foreground capitalize">{s.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Executive Summary */}
          <div className="p-6 bg-primary/5 rounded-2xl border border-primary/20">
            <h3 className="text-sm font-bold text-primary uppercase tracking-widest mb-4">Executive Briefing</h3>
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">HEALTH</p>
                <p className="text-foreground leading-relaxed font-medium">{insights.summary.health}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">CRITICAL BLOCKER</p>
                <p className="text-foreground leading-relaxed font-medium">{insights.summary.biggest_issue}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">STABILITY REPORT</p>
                <p className="text-foreground leading-relaxed font-medium">{insights.summary.stability}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Technical Bugs */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Technical Debt & Bugs
              </h3>
              <div className="flex flex-col gap-4">
                {insights.top_bugs.map((bug, i) => (
                  <div key={i} className="p-5 bg-card rounded-2xl border border-border group">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-card-foreground">
                        {bug.bug}
                      </h4>
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${
                        bug.severity === 'high'
                          ? 'bg-destructive/10 text-destructive'
                          : 'bg-warning/10 text-warning'
                      }`}>
                        {bug.severity}
                      </span>
                    </div>
                    <div className="flex flex-col gap-3 text-sm">
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Reproduction</p>
                        <p className="text-muted-foreground italic">{bug.repro_steps}</p>
                      </div>
                      <div className="p-3 bg-success/5 rounded-lg border border-success/20">
                        <p className="text-[10px] font-bold text-success uppercase mb-1">Suggested Fix</p>
                        <p className="text-foreground font-medium">{bug.suggested_fix}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Implementation Sprint */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Next Sprint (Action Items)
              </h3>
              <div className="flex flex-col gap-3">
                {insights.action_items.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                      item.priority === 'high'
                        ? 'bg-destructive text-destructive-foreground'
                        : 'bg-primary text-primary-foreground'
                    }`}>
                      {item.priority === 'high' ? 'A' : 'B'}
                    </div>
                    <div>
                      <p className="text-card-foreground font-semibold">{item.task}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{item.priority} Priority</p>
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
