import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BotMessageSquare,
  CheckCircle2,
  Circle,
  Compass,
  FolderGit2,
  Map,
  Radar,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import { formatAcademicPerformance, formatIndianEducationSummary } from '../data/indianEducation';
import { apiClient } from '../services/apiClient';
import type { OpportunityItem } from '../types/domain';
import { EmptyState } from '../components/common/EmptyState';
import { GlassCard } from '../components/common/GlassCard';
import { ProgressRing } from '../components/charts/ProgressRing';

export const DashboardPage: React.FC = () => {
  const {
    workspace,
    selectedCareer,
    navigate,
    loadDemoStudent,
    toggleDailyTask,
    updateMilestoneStatus,
  } = useNextPath();

  const [topOpps, setTopOpps] = useState<OpportunityItem[]>([]);

  useEffect(() => {
    let active = true;
    apiClient
      .getOpportunities(workspace?.profile ?? null, selectedCareer?.title ?? null)
      .then((res) => {
        if (active) setTopOpps(res.opportunities.slice(0, 2));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedCareer?.title, workspace?.profile]);

  const metrics = useMemo(() => {
    const ms = workspace?.roadmap?.milestones ?? [];
    const msDone = ms.filter((m) => m.status === 'completed').length;
    const roadmapPct = ms.length > 0 ? Math.round((msDone / ms.length) * 100) : 0;

    const gaps = workspace?.learningPlan?.skillGaps ?? [];
    const avgSkillPct =
      gaps.length > 0
        ? Math.round(gaps.reduce((acc, g) => acc + g.currentLevel, 0) / gaps.length)
        : 0;

    const projectsCompleted = (workspace?.projects ?? []).filter(
      (p) => p.portfolioStatus === 'completed'
    ).length;
    const projectsActive = (workspace?.projects ?? []).filter(
      (p) => p.portfolioStatus === 'in_progress' || p.portfolioStatus === 'saved'
    ).length;

    const readinessPct = selectedCareer
      ? Math.min(95, Math.round(roadmapPct * 0.4 + avgSkillPct * 0.45 + Math.min(2, projectsCompleted) * 10))
      : 0;

    const nextMilestone = ms.find((m) => m.status !== 'completed') ?? null;
    const nextDailyTask =
      workspace?.learningPlan?.dailyMission.find((t) => !t.completed) ?? null;

    return {
      msTotal: ms.length,
      msDone,
      roadmapPct,
      avgSkillPct,
      projectsCompleted,
      projectsActive,
      readinessPct,
      nextMilestone,
      nextDailyTask,
      upcomingMilestones: ms.filter((m) => m.status !== 'completed').slice(0, 3),
    };
  }, [selectedCareer, workspace]);

  if (!workspace?.hasCompletedOnboarding) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Welcome to NEXTPATH"
        description="Complete your 2-minute onboarding profile or load our Demo Student to explore a full personalized career strategy."
        actionLabel="Start Onboarding"
        onAction={() => navigate('onboarding')}
        secondaryLabel="Explore Demo Student"
        onSecondary={() => loadDemoStudent()}
      />
    );
  }

  // Compute dynamic "Your Next Move" recommendation
  const nextMove = !selectedCareer
    ? {
        eyebrow: 'Recommended Next Step',
        title: 'Choose Your Primary Career Goal',
        detail:
          'You have 3 AI-decoded career matches waiting. Pick one to unlock your multi-horizon roadmap and daily mission.',
        cta: 'Open Discover Careers',
        onClick: () => navigate('discover'),
      }
    : metrics.nextDailyTask
      ? {
          eyebrow: 'Your Next Move · Today',
          title: `${metrics.nextDailyTask.durationMinutes} min: ${metrics.nextDailyTask.title}`,
          detail: metrics.nextDailyTask.description,
          cta: 'Open Learn & Upskill',
          onClick: () => navigate('learn'),
        }
      : metrics.nextMilestone
        ? {
            eyebrow: `Your Next Move · ${metrics.nextMilestone.horizon}`,
            title: metrics.nextMilestone.title,
            detail: metrics.nextMilestone.description,
            cta: 'View in My Roadmap',
            onClick: () => navigate('roadmap'),
          }
        : {
            eyebrow: 'Your Next Move · Portfolio',
            title: 'Advance a Project in Project Studio',
            detail: 'Ship a measurable portfolio artifact or ask the Career Agent for your next stretch target.',
            cta: 'Open Project Studio',
            onClick: () => navigate('projects'),
          };

  const possessedCount =
    workspace.learningPlan?.skillGaps.filter((g) => g.status === 'possessed').length ?? 0;
  const improvingCount =
    workspace.learningPlan?.skillGaps.filter((g) => g.status === 'needs_improvement').length ?? 0;
  const missingCount =
    workspace.learningPlan?.skillGaps.filter((g) => g.status === 'missing').length ?? 0;

  return (
    <div className="space-y-6">
      {/* Personalized Welcome Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-cyan-300">
            Personal Strategy Cockpit
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Welcome back, {workspace.profile.name}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {formatIndianEducationSummary(workspace.profile)}
            {workspace.profile.gradingFormat !== 'Not specified' && workspace.profile.academicScore
              ? ` · ${formatAcademicPerformance(workspace.profile)}`
              : ''}{' '}
            ·{' '}
            {selectedCareer
              ? `Goal: ${selectedCareer.title} (${workspace.profile.dailyHours} hrs/day)`
              : 'Select a career goal from Discover Careers to activate your full roadmap.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('discover')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-violet-400/50 hover:text-white cursor-pointer"
        >
          <Compass className="h-3.5 w-3.5 text-violet-300" />
          {selectedCareer ? 'Compare Career Paths' : 'Choose Career Path'}
        </button>
      </div>

      {/* Central "Your Next Move" Hero Card + Career Readiness */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard className="lg:col-span-8 relative overflow-hidden border-violet-400/30 bg-gradient-to-br from-violet-950/40 via-[#0b1024] to-cyan-950/20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                <Zap className="h-3 w-3" />
                {nextMove.eyebrow}
              </div>
              <h2 className="font-display text-2xl font-bold text-white">{nextMove.title}</h2>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300">{nextMove.detail}</p>
            </div>

            <button
              type="button"
              onClick={nextMove.onClick}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/60 transition hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
            >
              {nextMove.cta}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Career Readiness
            </div>
            <div className="mt-1 font-display text-lg font-bold text-white">
              {selectedCareer ? selectedCareer.title : 'No Goal Set'}
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Indicative composite of roadmap ({metrics.roadmapPct}%), skills ({metrics.avgSkillPct}%),
              and completed builds ({metrics.projectsCompleted}).
            </p>
          </div>
          <ProgressRing value={metrics.readinessPct} size={98} sublabel="Indicative" />
        </GlassCard>
      </div>

      {/* Core Progress Trio: Roadmap / Skills / Projects */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <GlassCard hover onClick={() => navigate('roadmap')} className="cursor-pointer">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Roadmap Completion
            </span>
            <Map className="h-4 w-4 text-violet-300" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">
            {metrics.roadmapPct}%
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
              style={{ width: `${metrics.roadmapPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {metrics.msDone} of {metrics.msTotal} milestones completed
          </p>
        </GlassCard>

        <GlassCard hover onClick={() => navigate('learn')} className="cursor-pointer">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Skills Overview
            </span>
            <Target className="h-4 w-4 text-cyan-300" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-white">{possessedCount}</span>
            <span className="text-xs text-slate-400">ready</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
            <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-200">
              {improvingCount} improving
            </span>
            <span className="rounded bg-rose-500/15 px-2 py-0.5 text-rose-200">
              {missingCount} missing
            </span>
          </div>
        </GlassCard>

        <GlassCard hover onClick={() => navigate('projects')} className="cursor-pointer">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Portfolio Studio
            </span>
            <FolderGit2 className="h-4 w-4 text-emerald-300" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-white">
              {metrics.projectsCompleted}
            </span>
            <span className="text-xs text-slate-400">completed</span>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            {metrics.projectsActive} active/saved blueprint(s) in progress
          </p>
        </GlassCard>
      </div>

      {/* Lower Split: Today's Mission + Upcoming Milestones + AI Agent & Opportunities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Learning Mission */}
        <GlassCard className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Today’s Learning Mission</h2>
            <button
              type="button"
              onClick={() => navigate('learn')}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              Full Planner →
            </button>
          </div>

          {!workspace.learningPlan ? (
            <p className="mt-4 text-xs text-slate-400">
              Select a career goal to unlock your personalized daily study schedule.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {workspace.learningPlan.dailyMission.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleDailyTask(task.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                    task.completed
                      ? 'border-emerald-500/25 bg-emerald-950/15'
                      : 'border-slate-800 bg-slate-950/60 hover:border-violet-400/35'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                    <span
                      className={`truncate text-xs font-medium ${
                        task.completed ? 'text-emerald-200 line-through' : 'text-slate-100'
                      }`}
                    >
                      {task.durationMinutes}m · {task.title}
                    </span>
                  </div>
                  <span className="shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                    {task.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Upcoming Milestones */}
        <GlassCard className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Upcoming Milestones</h2>
            <button
              type="button"
              onClick={() => navigate('roadmap')}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              Open Roadmap →
            </button>
          </div>

          {metrics.upcomingMilestones.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">
              {selectedCareer
                ? 'All roadmap milestones completed! Add a stretch goal or regenerate.'
                : 'Select a career goal to populate your roadmap.'}
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {metrics.upcomingMilestones.map((ms) => (
                <div
                  key={ms.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] text-violet-200">
                        {ms.horizon}
                      </span>
                      <span className="truncate text-xs font-semibold text-white">{ms.title}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-400">
                      Deliverable: {ms.deliverable}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateMilestoneStatus(ms.id, 'completed')}
                    className="shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Bottom Row: Recommended Opportunities + AI Career Agent Entry */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radar className="h-4 w-4 text-cyan-300" />
              <h2 className="font-display text-lg font-bold text-white">
                Matched Sample Opportunities
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('opportunities')}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              Explore Radar →
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {topOpps.map((opp) => (
              <div
                key={opp.id}
                onClick={() => navigate('opportunities')}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 transition hover:border-cyan-400/35 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                    {opp.category}
                  </span>
                  <span className="font-mono text-[11px] text-cyan-300">
                    {opp.relevanceScore}% fit
                  </span>
                </div>
                <div className="mt-2 text-xs font-semibold text-white">{opp.title}</div>
                <div className="mt-1 text-[11px] text-slate-400">{opp.organizer}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-5 flex flex-col justify-between border-cyan-500/20">
          <div>
            <div className="flex items-center gap-2 text-cyan-300">
              <BotMessageSquare className="h-4 w-4" />
              <span className="font-mono text-xs uppercase tracking-wider">AI Career Agent</span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-white">
              Need strategic clarity right now?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Your strategist knows your {metrics.msTotal} milestones, skill gaps, and portfolio
              builds. Ask for a weekly plan or readiness check.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('agent')}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
          >
            <BotMessageSquare className="h-4 w-4" />
            Open AI Career Agent
          </button>
        </GlassCard>
      </div>
    </div>
  );
};
