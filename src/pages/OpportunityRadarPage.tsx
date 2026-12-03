import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  Info,
  MapPin,
  Radar,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import { formatIndianEducationSummary } from '../data/indianEducation';
import { apiClient } from '../services/apiClient';
import type { OpportunityCategory, OpportunityItem } from '../types/domain';
import { EmptyState } from '../components/common/EmptyState';
import { GlassCard } from '../components/common/GlassCard';
import { CardsSkeleton } from '../components/common/SkeletonLoader';

const CATEGORIES: ('All' | 'Bookmarked' | OpportunityCategory)[] = [
  'All',
  'Bookmarked',
  'Hackathon',
  'Buildathon',
  'Internship',
  'Scholarship',
  'Coding Competition',
  'Workshop',
  'Fellowship',
  'Developer Event',
];

export const OpportunityRadarPage: React.FC = () => {
  const { workspace, selectedCareer, toggleOpportunityBookmark } = useNextPath();
  const [items, setItems] = useState<OpportunityItem[]>([]);
  const [dataNotice, setDataNotice] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | 'Bookmarked' | OpportunityCategory>('All');

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiClient
      .getOpportunities(workspace?.profile ?? null, selectedCareer?.title ?? null)
      .then((res) => {
        if (!active) return;
        setItems(res.opportunities);
        setDataNotice(res.dataNotice);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCareer?.title, workspace?.profile]);

  const bookmarkedSet = useMemo(
    () => new Set(workspace?.bookmarkedOpportunityIds ?? []),
    [workspace?.bookmarkedOpportunityIds]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category === 'Bookmarked' && !bookmarkedSet.has(item.id)) return false;
      if (category !== 'All' && category !== 'Bookmarked' && item.category !== category) return false;
      if (!q) return true;
      const haystack = `${item.title} ${item.organizer} ${item.description} ${item.relevantSkills.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [bookmarkedSet, category, items, query]);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Opportunity Radar
          </h1>
          <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
            CURATED SAMPLE FEED
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Ranked against your skills and{' '}
          <strong className="text-slate-200">
            {selectedCareer?.title ||
              (workspace?.profile ? formatIndianEducationSummary(workspace.profile) : 'current profile')}
          </strong>
          .
        </p>
      </div>

      {/* Honest Data Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-3 text-xs text-amber-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <span>
          {dataNotice ||
            'Sample opportunities shown for demonstration. Live external job/hackathon APIs are not connected; verify official dates and eligibility directly before applying.'}
        </span>
      </div>

      {/* Search & Category Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, organizer, skill (e.g., Python, React, Cloud, Scholarship)..."
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
                {cat === 'Bookmarked' && bookmarkedSet.size > 0 ? ` (${bookmarkedSet.size})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <CardsSkeleton count={4} />
      ) : error ? (
        <EmptyState
          icon={Radar}
          title="Could Not Load Opportunities"
          description={error}
          actionLabel="Retry"
          onAction={() => window.location.reload()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Radar}
          title="No Matching Opportunities"
          description="Try clearing your search query or switching to All categories."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setCategory('All');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((opp) => {
            const isBookmarked = bookmarkedSet.has(opp.id);
            return (
              <GlassCard key={opp.id} hover className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
                        {opp.category}
                      </span>
                      {opp.relevanceScore && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                          <Sparkles className="h-3 w-3" />
                          {opp.relevanceScore}% profile fit
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark opportunity'}
                      onClick={() => toggleOpportunityBookmark(opp.id)}
                      className={`rounded-xl border p-2 transition cursor-pointer ${
                        isBookmarked
                          ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                      }`}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-white">{opp.title}</h2>
                  <p className="text-xs font-medium text-slate-400">{opp.organizer}</p>

                  <p className="mt-3 text-xs leading-relaxed text-slate-300">{opp.description}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 text-violet-300" />
                      <span>
                        <strong className="text-slate-300">Eligibility:</strong> {opp.eligibility}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-3.5 w-3.5 text-amber-300" />
                      <span>
                        <strong className="text-slate-300">Timeline:</strong> {opp.deadlineLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                      <span>
                        <strong className="text-slate-300">Format:</strong> {opp.locationOrFormat}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {opp.relevantSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md border border-slate-800 bg-slate-950/70 px-2 py-0.5 text-[11px] text-slate-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {opp.matchReasons && opp.matchReasons.length > 0 && (
                  <div className="mt-4 border-t border-slate-800/80 pt-3 text-[11px] text-emerald-300">
                    Why ranked high: {opp.matchReasons.join(' · ')}
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
