import React from 'react';
import { Cpu, Database, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import { GlassCard } from '../components/common/GlassCard';
import { ProviderBadge } from '../components/common/ProviderBadge';

export const SettingsPage: React.FC = () => {
  const {
    workspace,
    health,
    updatePreferences,
    loadDemoStudent,
    resetWorkspace,
    loadingFlags,
  } = useNextPath();

  if (!workspace) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage accessibility preferences, session data, and inspect AI / storage architecture.
        </p>
      </div>

      {/* Accessibility & Pace */}
      <GlassCard className="space-y-5">
        <h2 className="font-display text-lg font-bold text-white">Experience & Accessibility</h2>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-white">Reduced Motion</div>
            <div className="text-xs text-slate-400">
              Minimize UI transitions and ambient animations across NEXTPATH.
            </div>
          </div>
          <input
            type="checkbox"
            checked={workspace.preferences.reducedMotion}
            onChange={(e) => updatePreferences({ reducedMotion: e.target.checked })}
            className="h-4 w-4 accent-violet-500 cursor-pointer"
          />
        </label>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Weekly Target Learning Hours</div>
              <div className="text-xs text-slate-400">
                Used to calibrate weekly momentum indicators.
              </div>
            </div>
            <span className="font-mono text-sm font-bold text-cyan-300">
              {workspace.preferences.weeklyTargetHours} hrs/wk
            </span>
          </div>
          <input
            type="range"
            min={3}
            max={42}
            step={1}
            value={workspace.preferences.weeklyTargetHours}
            onChange={(e) => updatePreferences({ weeklyTargetHours: Number(e.target.value) })}
            className="mt-3 w-full accent-violet-500 cursor-pointer"
          />
        </div>
      </GlassCard>

      {/* Architecture & Provider Status */}
      <GlassCard className="space-y-4">
        <h2 className="font-display text-lg font-bold text-white">System Architecture Status</h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Cpu className="h-4 w-4 text-violet-300" />
                AI Provider Mode
              </span>
              <ProviderBadge provider={health?.aiMode ?? 'demo'} compact />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {health?.geminiConfigured
                ? 'Server-side Google Gemini API key is active. Credentials stay strictly on the server.'
                : 'No GEMINI_API_KEY configured on the server; running the contextual Demo AI Provider cleanly.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Database className="h-4 w-4 text-cyan-300" />
                Persistence Layer
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-200">
                {health?.persistenceMode === 'firestore' ? 'Firestore' : 'Local JSON + Cache'}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Session ID: <code className="text-slate-300">{workspace.sessionId}</code>. Progress
              persists across page refreshes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>API keys are never bundled or exposed in frontend client code.</span>
        </div>
      </GlassCard>

      {/* Demo & Workspace Controls */}
      <GlassCard className="space-y-4">
        <h2 className="font-display text-lg font-bold text-white">Workspace Controls</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loadingFlags.demo}
            onClick={() => loadDemoStudent()}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Load Demo Student (Arjun · B.Tech CSE 2nd Year)
          </button>

          <button
            type="button"
            onClick={() => resetWorkspace()}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Workspace & Start Fresh Onboarding
          </button>
        </div>
      </GlassCard>
    </div>
  );
};
