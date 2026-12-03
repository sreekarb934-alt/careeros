import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Flag,
  Loader2,
  Map,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import type {
  MilestonePriority,
  MilestoneStatus,
  RoadmapHorizon,
  RoadmapMilestone,
  RoadmapPhase,
} from '../types/domain';
import { EmptyState } from '../components/common/EmptyState';
import { GlassCard } from '../components/common/GlassCard';
import { ProviderBadge } from '../components/common/ProviderBadge';

const HORIZON_TABS: { id: 'all' | RoadmapHorizon; label: string; sub: string }[] = [
  { id: 'all', label: 'Full Timeline', sub: 'All Horizons' },
  { id: '30-day', label: '30-Day Plan', sub: 'Immediate Sprint' },
  { id: '90-day', label: '90-Day Plan', sub: 'Core Growth' },
  { id: '6-month', label: '6-Month Plan', sub: 'Portfolio & Internships' },
  { id: 'long-term', label: 'Long-Term', sub: 'Career Readiness' },
];

export const RoadmapPage: React.FC = () => {
  const {
    workspace,
    selectedCareer,
    loadingFlags,
    generateRoadmap,
    updateMilestoneStatus,
    editMilestone,
    addMilestone,
    deleteMilestone,
    navigate,
    loadDemoStudent,
  } = useNextPath();

  const [horizonFilter, setHorizonFilter] = useState<'all' | RoadmapHorizon>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newHorizon, setNewHorizon] = useState<RoadmapHorizon>('30-day');
  const [newPhase, setNewPhase] = useState<RoadmapPhase>('Skill Acquisition');
  const [newPriority, setNewPriority] = useState<MilestonePriority>('High');
  const [newTime, setNewTime] = useState('2 weeks');
  const [newDeliverable, setNewDeliverable] = useState('');

  const roadmap = workspace?.roadmap ?? null;

  const stats = useMemo(() => {
    const list = roadmap?.milestones ?? [];
    const total = list.length;
    const completed = list.filter((m) => m.status === 'completed').length;
    const inProgress = list.filter((m) => m.status === 'in_progress').length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pct };
  }, [roadmap]);

  const filteredMilestones = useMemo(() => {
    if (!roadmap) return [];
    if (horizonFilter === 'all') return roadmap.milestones;
    return roadmap.milestones.filter((m) => m.horizon === horizonFilter);
  }, [horizonFilter, roadmap]);

  if (!selectedCareer) {
    return (
      <EmptyState
        icon={Compass}
        title="Select a Career Goal First"
        description="Choose one of your AI-matched career paths in Discover Careers to generate your interactive 30-day, 90-day, 6-month, and long-term roadmap."
        actionLabel="Discover Careers"
        onAction={() => navigate('discover')}
        secondaryLabel="Load Demo Student"
        onSecondary={() => loadDemoStudent()}
      />
    );
  }

  if (!roadmap) {
    return (
      <EmptyState
        icon={Map}
        title={`Generate Roadmap for ${selectedCareer.title}`}
        description="Build a structured, editable multi-horizon execution plan starting from your current skills."
        actionLabel={loadingFlags.roadmap ? 'Generating Roadmap...' : 'Generate My Roadmap'}
        onAction={() => generateRoadmap()}
      />
    );
  }

  const openAddModal = () => {
    setEditingId(null);
    setNewTitle('');
    setNewDesc('');
    setNewHorizon('30-day');
    setNewPhase('Skill Acquisition');
    setNewPriority('High');
    setNewTime('2 weeks');
    setNewDeliverable('');
    setShowAddModal(true);
  };

  const openEditModal = (ms: RoadmapMilestone) => {
    setEditingId(ms.id);
    setNewTitle(ms.title);
    setNewDesc(ms.description);
    setNewHorizon(ms.horizon);
    setNewPhase(ms.phase);
    setNewPriority(ms.priority);
    setNewTime(ms.estimatedTime);
    setNewDeliverable(ms.deliverable);
    setShowAddModal(true);
  };

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (editingId) {
      editMilestone(editingId, {
        horizon: newHorizon,
        phase: newPhase,
        title: newTitle.trim(),
        description: newDesc.trim() || 'Updated student milestone.',
        priority: newPriority,
        estimatedTime: newTime.trim() || '1 week',
        deliverable: newDeliverable.trim() || 'Completed milestone artifact',
      });
    } else {
      addMilestone({
        horizon: newHorizon,
        phase: newPhase,
        title: newTitle.trim(),
        description: newDesc.trim() || 'Custom student milestone.',
        priority: newPriority,
        estimatedTime: newTime.trim() || '1 week',
        status: 'not_started',
        resources: ['Self-Selected Study Materials'],
        deliverable: newDeliverable.trim() || 'Completed milestone artifact',
      });
    }
    setEditingId(null);
    setNewTitle('');
    setNewDesc('');
    setNewDeliverable('');
    setShowAddModal(false);
  };

  const cycleStatus = (current: MilestoneStatus): MilestoneStatus => {
    if (current === 'not_started') return 'in_progress';
    if (current === 'in_progress') return 'completed';
    return 'not_started';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {roadmap.careerTitle} Roadmap
            </h1>
            <ProviderBadge provider={roadmap.aiProvider} />
          </div>
          <p className="mt-1 text-sm text-slate-400">{roadmap.startingPointSummary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Milestone
          </button>
          <button
            type="button"
            disabled={loadingFlags.roadmap}
            onClick={() => generateRoadmap()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-violet-400/50 hover:text-white disabled:opacity-50 cursor-pointer"
          >
            {loadingFlags.roadmap ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 text-cyan-300" />
            )}
            Regenerate
          </button>
        </div>
      </div>

      {/* Progress & Assessment Banner */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-8">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
            Current Skill Assessment
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
            {roadmap.currentSkillAssessment}
          </p>
        </GlassCard>

        <GlassCard className="lg:col-span-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Completion
            </span>
            <span className="font-mono text-lg font-bold text-cyan-300">{stats.pct}%</span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400 transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
          <div className="mt-3 flex justify-between text-xs text-slate-400">
            <span>{stats.completed} completed</span>
            <span>{stats.inProgress} in progress</span>
            <span>{stats.total} total</span>
          </div>
        </GlassCard>
      </div>

      {/* Timeline Horizon Tabs */}
      <div className="flex flex-wrap gap-2">
        {HORIZON_TABS.map((tab) => {
          const active = horizonFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setHorizonFilter(tab.id)}
              className={`rounded-xl border px-3.5 py-2 text-left transition cursor-pointer ${
                active
                  ? 'border-violet-400/50 bg-violet-500/15 text-white'
                  : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="text-xs font-semibold">{tab.label}</div>
              <div className="text-[10px] text-slate-400">{tab.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Visual Timeline */}
      {filteredMilestones.length === 0 ? (
        <EmptyState
          icon={Map}
          title="No Milestones in This Horizon"
          description="Add a custom milestone or switch back to Full Timeline."
          actionLabel="Add Custom Milestone"
          onAction={() => setShowAddModal(true)}
          secondaryLabel="Show Full Timeline"
          onSecondary={() => setHorizonFilter('all')}
        />
      ) : (
        <div className="relative space-y-4 pl-6 sm:pl-8">
          {/* Vertical Spine */}
          <div className="absolute bottom-4 left-2.5 top-4 w-px bg-gradient-to-b from-violet-500/60 via-indigo-500/40 to-cyan-500/20 sm:left-3.5" />

          {filteredMilestones.map((ms) => {
            const isDone = ms.status === 'completed';
            const isWorking = ms.status === 'in_progress';

            return (
              <div key={ms.id} className="relative">
                {/* Timeline Node */}
                <button
                  type="button"
                  title="Cycle milestone status"
                  onClick={() => updateMilestoneStatus(ms.id, cycleStatus(ms.status))}
                  className={`absolute -left-6 top-6 flex h-5 w-5 items-center justify-center rounded-full border transition sm:-left-8 cursor-pointer ${
                    isDone
                      ? 'border-emerald-400 bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                      : isWorking
                        ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                        : 'border-slate-600 bg-slate-950 text-slate-500 hover:border-violet-400'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : isWorking ? (
                    <Clock className="h-3 w-3" />
                  ) : (
                    <Circle className="h-2.5 w-2.5" />
                  )}
                </button>

                <GlassCard
                  hover
                  className={isDone ? 'border-emerald-500/25 bg-emerald-950/10' : ''}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-violet-400/25 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] uppercase text-violet-200">
                          {ms.horizon}
                        </span>
                        <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                          {ms.phase}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            ms.priority === 'High'
                              ? 'bg-rose-500/15 text-rose-300'
                              : ms.priority === 'Medium'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {ms.priority} Priority
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          Est. {ms.estimatedTime}
                        </span>
                      </div>

                      <h3
                        className={`font-display text-lg font-bold ${
                          isDone ? 'text-emerald-200 line-through decoration-emerald-500/50' : 'text-white'
                        }`}
                      >
                        {ms.title}
                      </h3>
                    </div>

                    {/* Status Selector & Delete */}
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${ms.title}`}
                        value={ms.status}
                        onChange={(e) =>
                          updateMilestoneStatus(ms.id, e.target.value as MilestoneStatus)
                        }
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-violet-400 focus:outline-none cursor-pointer"
                      >
                        <option value="not_started">Not Started</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>

                      <button
                        type="button"
                        aria-label={`Edit ${ms.title}`}
                        onClick={() => openEditModal(ms)}
                        className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-violet-400/50 hover:bg-violet-500/10 hover:text-violet-200 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${ms.title}`}
                        onClick={() => deleteMilestone(ms.id)}
                        className="rounded-lg border border-slate-800 p-1.5 text-slate-500 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{ms.description}</p>

                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-3 text-xs sm:grid-cols-2">
                    <div>
                      <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                        <Flag className="h-3.5 w-3.5" />
                        Deliverable:
                      </span>{' '}
                      <span className="text-slate-300">{ms.deliverable}</span>
                    </div>
                    {ms.resources.length > 0 && (
                      <div>
                        <span className="font-semibold text-slate-400">Suggested Study Topics: </span>
                        <span className="text-slate-300">{ms.resources.join(' · ')}</span>
                      </div>
                    )}
                  </div>
                </GlassCard>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Milestone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <GlassCard className="w-full max-w-lg border-violet-400/30" padding="lg">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Roadmap Milestone' : 'Add Roadmap Milestone'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMilestone} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Milestone Title
                </label>
                <input
                  required
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Build REST API Integration Tests"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Horizon
                  </label>
                  <select
                    value={newHorizon}
                    onChange={(e) => setNewHorizon(e.target.value as RoadmapHorizon)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="30-day">30-Day</option>
                    <option value="90-day">90-Day</option>
                    <option value="6-month">6-Month</option>
                    <option value="long-term">Long-Term</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Phase
                  </label>
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value as RoadmapPhase)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="Starting Point">Starting Point</option>
                    <option value="Skill Acquisition">Skill Acquisition</option>
                    <option value="Project Building">Project Building</option>
                    <option value="Portfolio & Internships">Portfolio & Internships</option>
                    <option value="Career Readiness">Career Readiness</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Priority
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as MilestonePriority)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Estimated Time
                  </label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="e.g., 10 days"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Concrete Deliverable
                  </label>
                  <input
                    type="text"
                    value={newDeliverable}
                    onChange={(e) => setNewDeliverable(e.target.value)}
                    placeholder="e.g., Passing test suite in GitHub"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What does this milestone unlock?"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
                >
                  Save Milestone
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
