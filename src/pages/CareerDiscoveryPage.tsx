import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  Loader2,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import { formatAcademicPerformance, formatIndianEducationSummary } from '../data/indianEducation';
import { EmptyState } from '../components/common/EmptyState';
import { GlassCard } from '../components/common/GlassCard';
import { ProviderBadge } from '../components/common/ProviderBadge';
import { CardsSkeleton } from '../components/common/SkeletonLoader';

export const CareerDiscoveryPage: React.FC = () => {
  const {
    workspace,
    selectedCareer,
    loadingFlags,
    generateCareerRecommendations,
    selectCareer,
    navigate,
    loadDemoStudent,
  } = useNextPath();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activatingId, setActivatingId] = useState<string | null>(null);

  if (!workspace?.hasCompletedOnboarding) {
    return (
      <EmptyState
        icon={Compass}
        title="Complete Your Profile First"
        description="Tell NEXTPATH about your subjects, interests, current skills, and goals so our AI Discovery Engine can decode your top 3 tailored career paths."
        actionLabel="Start Onboarding"
        onAction={() => navigate('onboarding')}
        secondaryLabel="Load Demo Student"
        onSecondary={() => loadDemoStudent()}
      />
    );
  }

  const recommendations = workspace.careerRecommendations;

  const handleChoose = async (careerId: string) => {
    setActivatingId(careerId);
    try {
      await selectCareer(careerId);
    } finally {
      setActivatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              AI Career Discovery Engine
            </h1>
            <ProviderBadge provider={workspace.recommendationsProvider} />
          </div>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Analyzed against <strong className="text-slate-200">{workspace.profile.name}</strong> (
            {formatIndianEducationSummary(workspace.profile)}
            {workspace.profile.gradingFormat !== 'Not specified' && workspace.profile.academicScore
              ? `, ${formatAcademicPerformance(workspace.profile)}`
              : ''}
            ), {workspace.profile.currentSkills.length} active skills, and{' '}
            {workspace.profile.dailyHours} hrs/day pace.
          </p>
        </div>

        <button
          type="button"
          disabled={loadingFlags.careers}
          onClick={() => generateCareerRecommendations()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-violet-400/50 hover:text-white disabled:opacity-50 cursor-pointer"
        >
          {loadingFlags.careers ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5 text-cyan-300" />
          )}
          Refresh Matches
        </button>
      </div>

      {/* Indicative AI Estimate Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-indigo-500/20 bg-indigo-500/[0.07] px-4 py-3 text-xs text-slate-300">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
        <span>
          Fit scores shown below are <strong className="text-white">indicative AI estimates</strong>{' '}
          derived from your profile overlap — not psychometric or scientifically validated scores.
          Expand each path to inspect required skills, gaps, and progression.
        </span>
      </div>

      {loadingFlags.careers ? (
        <CardsSkeleton count={3} />
      ) : recommendations.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No Career Recommendations Yet"
          description="Generate 3 personalized career paths tailored to your profile."
          actionLabel="Generate Recommendations"
          onAction={() => generateCareerRecommendations()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {recommendations.map((career) => {
            const isSelected = selectedCareer?.id === career.id;
            const isExpanded = expandedId === career.id;
            const isActivating = activatingId === career.id;

            return (
              <GlassCard
                key={career.id}
                hover
                className={`flex flex-col justify-between transition ${
                  isSelected ? 'border-cyan-400/50 ring-1 ring-cyan-400/25' : ''
                }`}
              >
                <div>
                  {/* Card Top Meta */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                      {career.difficultyLevel}
                    </span>
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-cyan-300">
                        {career.indicativeFitScore}%
                      </span>
                      <span className="ml-1 text-[10px] uppercase tracking-wider text-slate-500">
                        Indicative Fit
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-bold text-white">{career.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{career.tagline}</p>

                  {/* Why It Matches */}
                  <div className="mt-4 rounded-xl border border-slate-800/90 bg-slate-950/60 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                      Why It Matches You
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {career.whyItMatches}
                    </p>
                  </div>

                  {/* Required Skills */}
                  <div className="mt-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Required Skills
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {career.requiredSkills.map((sk) => {
                        const isMissing = career.missingSkills.some(
                          (m) => m.toLowerCase() === sk.toLowerCase()
                        );
                        return (
                          <span
                            key={sk}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              isMissing
                                ? 'border border-amber-500/30 bg-amber-500/10 text-amber-200'
                                : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                            }`}
                          >
                            {sk}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Missing Skills Summary */}
                  {career.missingSkills.length > 0 && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-3 py-2.5 text-xs text-amber-200">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <div>
                        <span className="font-semibold">Skills to Develop: </span>
                        <span className="text-amber-100/90">{career.missingSkills.join(', ')}</span>
                      </div>
                    </div>
                  )}

                  {/* Expandable Deep Details */}
                  {isExpanded && (
                    <div className="mt-4 space-y-4 border-t border-slate-800/80 pt-4 text-xs">
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                          <GraduationCap className="h-3.5 w-3.5 text-violet-300" />
                          Recommended Qualifications
                        </div>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                          {career.recommendedQualifications.map((q) => (
                            <li key={q}>{q}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                          <TrendingUp className="h-3.5 w-3.5 text-cyan-300" />
                          Career Progression
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-slate-300">
                          {career.careerProgression.map((stage, i) => (
                            <React.Fragment key={stage}>
                              <span className="rounded bg-slate-800/90 px-2 py-0.5 text-[11px]">
                                {stage}
                              </span>
                              {i < career.careerProgression.length - 1 && (
                                <ArrowRight className="h-3 w-3 text-slate-500" />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                          <Briefcase className="h-3.5 w-3.5 text-indigo-300" />
                          Industry Opportunities
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {career.industryOpportunities.map((ind) => (
                            <span
                              key={ind}
                              className="rounded-md border border-slate-800 bg-slate-950/60 px-2 py-0.5 text-[11px] text-slate-300"
                            >
                              {ind}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-slate-200">Suggested First Steps</div>
                        <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-slate-400">
                          {career.suggestedFirstSteps.map((st) => (
                            <li key={st}>{st}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : career.id)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/50 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        Hide Career Details <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        View Qualifications, Progression & Steps <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isActivating}
                    onClick={() => handleChoose(career.id)}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/20'
                        : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-950/50 hover:from-violet-500 hover:to-indigo-500'
                    }`}
                  >
                    {isActivating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Building Your Roadmap & Plan...
                      </>
                    ) : isSelected ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Active Career Goal (Open Dashboard)
                      </>
                    ) : (
                      <>
                        Choose This Career
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
