import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FolderGit2,
  Layers,
  Loader2,
  PlayCircle,
  RefreshCw,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import type { PortfolioStatus, ProjectDifficulty } from '../types/domain';
import { EmptyState } from '../components/common/EmptyState';
import { GlassCard } from '../components/common/GlassCard';
import { ProviderBadge } from '../components/common/ProviderBadge';

export const ProjectStudioPage: React.FC = () => {
  const {
    workspace,
    selectedCareer,
    loadingFlags,
    generateProjects,
    updateProjectStatus,
    addMilestone,
    navigate,
    loadDemoStudent,
  } = useNextPath();

  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Portfolio' | ProjectDifficulty>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const projects = workspace?.projects ?? [];

  const portfolioStats = useMemo(() => {
    const saved = projects.filter((p) => p.portfolioStatus === 'saved').length;
    const inProgress = projects.filter((p) => p.portfolioStatus === 'in_progress').length;
    const completed = projects.filter((p) => p.portfolioStatus === 'completed').length;
    const activeTotal = saved + inProgress + completed;
    return { saved, inProgress, completed, activeTotal };
  }, [projects]);

  const filtered = useMemo(() => {
    if (difficultyFilter === 'All') return projects;
    if (difficultyFilter === 'Portfolio') {
      return projects.filter((p) => p.savedToRoadmap || p.portfolioStatus !== 'suggested');
    }
    return projects.filter((p) => p.difficulty === difficultyFilter);
  }, [difficultyFilter, projects]);

  if (!selectedCareer) {
    return (
      <EmptyState
        icon={Compass}
        title="Select a Career Goal First"
        description="Choose your target career in Discover Careers to unlock AI-tailored project blueprints engineered around your skill gaps."
        actionLabel="Discover Careers"
        onAction={() => navigate('discover')}
        secondaryLabel="Load Demo Student"
        onSecondary={() => loadDemoStudent()}
      />
    );
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FolderGit2}
        title={`Generate Project Blueprints for ${selectedCareer.title}`}
        description="Get beginner, intermediate, and advanced portfolio ideas tailored to your current skills and missing competencies."
        actionLabel={loadingFlags.projects ? 'Generating...' : 'Generate Project Blueprints'}
        onAction={() => generateProjects()}
      />
    );
  }

  const handleSaveToRoadmap = (projectId: string, name: string, hours: number, outcome: string) => {
    updateProjectStatus(projectId, 'saved', true);
    const milestoneTitle = `Build Portfolio Project: ${name}`;
    const alreadyExists = workspace?.roadmap?.milestones.some(
      (m) => m.title.toLowerCase() === milestoneTitle.toLowerCase()
    );
    if (workspace?.roadmap && !alreadyExists) {
      addMilestone({
        horizon: '90-day',
        phase: 'Project Building',
        title: milestoneTitle,
        description: `Saved from Project Studio (~${hours} hrs).`,
        priority: 'High',
        estimatedTime: `${Math.max(1, Math.ceil(hours / 10))} weeks`,
        status: 'not_started',
        resources: ['Project Studio Implementation Plan'],
        deliverable: outcome || 'Deployed repository + README case study',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Project Studio & Portfolio Intelligence
            </h1>
            <ProviderBadge provider={workspace?.projectsProvider} />
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Targeted builds closing skill gaps for{' '}
            <strong className="text-slate-200">{selectedCareer.title}</strong>.
          </p>
        </div>

        <button
          type="button"
          disabled={loadingFlags.projects}
          onClick={() => generateProjects()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-violet-400/50 hover:text-white disabled:opacity-50 cursor-pointer"
        >
          {loadingFlags.projects ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5 text-cyan-300" />
          )}
          Generate New Ideas
        </button>
      </div>

      {/* Portfolio Progress Strip */}
      <GlassCard className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <div className="text-xs text-slate-400">Active Portfolio Builds</div>
          <div className="mt-1 font-display text-2xl font-bold text-white">
            {portfolioStats.activeTotal}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Saved to Roadmap</div>
          <div className="mt-1 font-display text-2xl font-bold text-violet-300">
            {portfolioStats.saved}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">In Progress</div>
          <div className="mt-1 font-display text-2xl font-bold text-amber-300">
            {portfolioStats.inProgress}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Completed</div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {portfolioStats.completed}
          </div>
        </div>
      </GlassCard>

      {/* Difficulty & Portfolio Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Portfolio', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setDifficultyFilter(lvl)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              difficultyFilter === lvl
                ? 'border-violet-400/50 bg-violet-500/20 text-white'
                : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
            }`}
          >
            {lvl === 'Portfolio' ? `My Portfolio (${portfolioStats.activeTotal})` : lvl}
          </button>
        ))}
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filtered.map((proj) => {
          const isExpanded = expandedId === proj.id;
          const statusColor =
            proj.portfolioStatus === 'completed'
              ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
              : proj.portfolioStatus === 'in_progress'
                ? 'border-amber-500/35 bg-amber-500/15 text-amber-200'
                : proj.portfolioStatus === 'saved'
                  ? 'border-violet-500/35 bg-violet-500/15 text-violet-200'
                  : 'border-slate-700 bg-slate-800/80 text-slate-300';

          return (
            <GlassCard key={proj.id} hover className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                      {proj.difficulty}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      ~{proj.estimatedHours} hrs
                    </span>
                  </div>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusColor}`}>
                    {proj.portfolioStatus.replace('_', ' ')}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-bold text-white">{proj.name}</h2>

                <div className="mt-3 space-y-2.5 text-xs">
                  <div>
                    <span className="font-semibold text-violet-300">Problem Statement: </span>
                    <span className="text-slate-300">{proj.problemStatement}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-cyan-300">Why It Matters: </span>
                    <span className="text-slate-300">{proj.whyItMatters}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {proj.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-800 bg-slate-950/70 px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-slate-800/80 pt-4 text-xs">
                    <div>
                      <div className="font-semibold text-white">Step-by-Step Implementation Plan</div>
                      <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-slate-300">
                        {proj.implementationSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <span className="font-semibold text-emerald-300">Expected Outcome: </span>
                      <span className="text-slate-300">{proj.expectedOutcome}</span>
                    </div>

                    <div>
                      <div className="font-semibold text-slate-200">Skills Demonstrated</div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {proj.skillsDemonstrated.map((sk) => (
                          <span
                            key={sk}
                            className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-200"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-slate-200">Portfolio Presentation Tips</div>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-400">
                        {proj.portfolioPresentationTips.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : proj.id)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/50 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5" />
                  {isExpanded ? 'Hide Implementation Plan' : 'View Implementation Plan & Portfolio Tips'}
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>

                <div className="flex flex-wrap gap-2">
                  {proj.portfolioStatus === 'suggested' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveToRoadmap(
                          proj.id,
                          proj.name,
                          proj.estimatedHours,
                          proj.expectedOutcome
                        )
                      }
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      Save to Roadmap
                    </button>
                  )}

                  {proj.portfolioStatus !== 'in_progress' && proj.portfolioStatus !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => updateProjectStatus(proj.id, 'in_progress', true)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Start Build
                    </button>
                  )}

                  {proj.portfolioStatus !== 'completed' ? (
                    <button
                      type="button"
                      onClick={() => updateProjectStatus(proj.id, 'completed', true)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Completed
                    </button>
                  ) : (
                    <select
                      aria-label={`Change status for ${proj.name}`}
                      value={proj.portfolioStatus}
                      onChange={(e) =>
                        updateProjectStatus(proj.id, e.target.value as PortfolioStatus, true)
                      }
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
                    >
                      <option value="completed">Completed</option>
                      <option value="in_progress">In Progress</option>
                      <option value="saved">Saved</option>
                      <option value="suggested">Suggested</option>
                    </select>
                  )}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
