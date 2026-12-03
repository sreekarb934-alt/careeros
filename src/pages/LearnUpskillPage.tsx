import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpenCheck,
  CheckCircle2,
  Circle,
  Compass,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import type { DailyMissionTask } from '../types/domain';
import { EmptyState } from '../components/common/EmptyState';
import { GlassCard } from '../components/common/GlassCard';
import { ProviderBadge } from '../components/common/ProviderBadge';
import { SkillRadarChart } from '../components/charts/SkillRadarChart';

export const LearnUpskillPage: React.FC = () => {
  const {
    workspace,
    selectedCareer,
    loadingFlags,
    generateLearningPlan,
    toggleDailyTask,
    addDailyTask,
    navigate,
    loadDemoStudent,
  } = useNextPath();

  const [showAddTask, setShowAddTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskMinutes, setTaskMinutes] = useState(30);
  const [taskCategory, setTaskCategory] = useState<DailyMissionTask['category']>('Practice');

  const plan = workspace?.learningPlan ?? null;

  const dailyStats = useMemo(() => {
    const tasks = plan?.dailyMission ?? [];
    const totalMin = tasks.reduce((acc, t) => acc + t.durationMinutes, 0);
    const doneMin = tasks.filter((t) => t.completed).reduce((acc, t) => acc + t.durationMinutes, 0);
    const doneCount = tasks.filter((t) => t.completed).length;
    const pct = totalMin > 0 ? Math.round((doneMin / totalMin) * 100) : 0;
    return { totalMin, doneMin, doneCount, totalCount: tasks.length, pct };
  }, [plan]);

  if (!selectedCareer) {
    return (
      <EmptyState
        icon={Compass}
        title="Select a Career Goal First"
        description="Choose a target career in Discover Careers so NEXTPATH can map your exact skill gaps and build Today’s Learning Mission."
        actionLabel="Discover Careers"
        onAction={() => navigate('discover')}
        secondaryLabel="Load Demo Student"
        onSecondary={() => loadDemoStudent()}
      />
    );
  }

  if (!plan) {
    return (
      <EmptyState
        icon={BookOpenCheck}
        title="Generate Your Learning Plan"
        description={`Analyze your skill gaps for ${selectedCareer.title} and generate a tailored daily learning mission.`}
        actionLabel={loadingFlags.learning ? 'Generating...' : 'Generate Learning Plan'}
        onAction={() => generateLearningPlan()}
      />
    );
  }

  const possessed = plan.skillGaps.filter((g) => g.status === 'possessed');
  const needsWork = plan.skillGaps.filter((g) => g.status === 'needs_improvement');
  const missing = plan.skillGaps.filter((g) => g.status === 'missing');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addDailyTask({
      title: taskTitle.trim(),
      durationMinutes: Number(taskMinutes) || 30,
      category: taskCategory,
      description: `Self-added ${taskCategory.toLowerCase()} focus block.`,
    });
    setTaskTitle('');
    setShowAddTask(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Learn & Upskill Intelligence
            </h1>
            <ProviderBadge provider={plan.aiProvider} />
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Skill-gap diagnostics and daily execution calibrated for{' '}
            <strong className="text-slate-200">{plan.careerTitle}</strong> ({workspace?.profile.dailyHours}{' '}
            hrs/day).
          </p>
        </div>

        <button
          type="button"
          disabled={loadingFlags.learning}
          onClick={() => generateLearningPlan()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-violet-400/50 hover:text-white disabled:opacity-50 cursor-pointer"
        >
          {loadingFlags.learning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5 text-cyan-300" />
          )}
          Refresh Plan
        </button>
      </div>

      {/* Top Row: Today's Mission + Weekly Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Mission */}
        <GlassCard className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                Daily Learning Planner
              </div>
              <h2 className="mt-0.5 font-display text-xl font-bold text-white">Today’s Mission</h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="font-mono text-sm font-bold text-white">
                  {dailyStats.doneMin} / {dailyStats.totalMin} min
                </div>
                <div className="text-[11px] text-slate-400">
                  {dailyStats.doneCount}/{dailyStats.totalCount} completed
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTask((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/25 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-500"
              style={{ width: `${dailyStats.pct}%` }}
            />
          </div>

          {showAddTask && (
            <form
              onSubmit={handleAddTask}
              className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-violet-400/25 bg-slate-950/70 p-3 sm:grid-cols-12"
            >
              <input
                required
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g., Implement unit tests for API"
                className="sm:col-span-6 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
              />
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value as DailyMissionTask['category'])}
                className="sm:col-span-3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
              >
                <option value="Learn">Learn</option>
                <option value="Practice">Practice</option>
                <option value="Build">Build</option>
                <option value="Review">Review</option>
              </select>
              <input
                type="number"
                min={5}
                max={240}
                value={taskMinutes}
                onChange={(e) => setTaskMinutes(Number(e.target.value))}
                className="sm:col-span-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
              >
                Add
              </button>
            </form>
          )}

          <div className="mt-4 space-y-2.5">
            {plan.dailyMission.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleDailyTask(task.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  task.completed
                    ? 'border-emerald-500/30 bg-emerald-950/15'
                    : 'border-slate-800 bg-slate-950/55 hover:border-violet-400/35'
                }`}
              >
                {task.completed ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        task.completed ? 'text-emerald-200 line-through' : 'text-white'
                      }`}
                    >
                      {task.durationMinutes} min: {task.title}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {task.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{task.description}</p>
                </div>
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Skill Radar + Weekly Learning Chart */}
        <div className="lg:col-span-5 space-y-6">
          <GlassCard>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-violet-300">
                  Competency Radar
                </div>
                <h2 className="font-display text-lg font-bold text-white">Current vs. Target</h2>
              </div>
              <span className="text-[11px] text-slate-400">Indicative readiness</span>
            </div>
            <SkillRadarChart skills={plan.skillGaps} />
          </GlassCard>

          <GlassCard>
            <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
              Weekly Learning Overview
            </div>
            <h2 className="mt-0.5 font-display text-lg font-bold text-white">
              Planned vs. Completed (Minutes)
            </h2>
            <div className="mt-3 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plan.weeklyOverview}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1024',
                      borderColor: 'rgba(139, 92, 246, 0.35)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="plannedMinutes" name="Planned" fill="#334155" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completedMinutes" name="Completed" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Skill Gap 3-Column Breakdown */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            title: 'Skills Already Possessed',
            items: possessed,
            badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
            barClass: 'bg-emerald-400',
          },
          {
            title: 'Needs Improvement',
            items: needsWork,
            badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
            barClass: 'bg-amber-400',
          },
          {
            title: 'Missing Essential Skills',
            items: missing,
            badgeClass: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
            barClass: 'bg-violet-400',
          },
        ].map((col) => (
          <GlassCard key={col.title}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">{col.title}</h3>
              <span className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${col.badgeClass}`}>
                {col.items.length}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {col.items.length === 0 ? (
                <p className="text-xs text-slate-500">None in this category.</p>
              ) : (
                col.items.map((gap) => (
                  <div
                    key={gap.skill}
                    className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{gap.skill}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {gap.currentLevel}% → {gap.targetLevel}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${col.barClass}`}
                        style={{ width: `${gap.currentLevel}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-400">{gap.rationale}</p>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Recommended Learning Sequence */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-violet-300">
              Structured Curriculum
            </div>
            <h2 className="mt-0.5 font-display text-xl font-bold text-white">
              Recommended Learning Sequence
            </h2>
          </div>
          <span className="hidden items-center gap-1.5 text-xs text-slate-400 sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            Resource topics listed without unverified external links
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {plan.learningSequence.map((mod) => (
            <div
              key={mod.step}
              className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-violet-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-violet-200">
                  STEP {mod.step} · ~{mod.estimatedWeeks}w
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-white">{mod.title}</h3>
              <p className="text-xs text-slate-300">{mod.focus}</p>
              <div className="text-xs">
                <span className="font-semibold text-cyan-300">Practical Assignment: </span>
                <span className="text-slate-300">{mod.practicalAssignment}</span>
              </div>
              <div className="text-xs">
                <span className="font-semibold text-emerald-300">Milestone Outcome: </span>
                <span className="text-slate-400">{mod.milestoneOutcome}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {mod.suggestedResourceTypes.map((r) => (
                  <span
                    key={r}
                    className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
