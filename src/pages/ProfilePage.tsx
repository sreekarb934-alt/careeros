import React, { useEffect, useState } from 'react';
import { Loader2, RefreshCw, Save, UserCircle2 } from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import {
  formatAcademicPerformance,
  formatIndianEducationSummary,
  normalizeStudentProfile,
} from '../data/indianEducation';
import type { LearningStyle, StudentProfile } from '../types/domain';
import { GlassCard } from '../components/common/GlassCard';
import { IndianEducationFields } from '../components/common/IndianEducationFields';
import { TagInput } from '../components/common/TagInput';

const LEARNING_STYLES: LearningStyle[] = [
  'Hands-on Projects',
  'Visual & Interactive',
  'Structured Courses & Reading',
  'Mixed / Balanced',
];

export const ProfilePage: React.FC = () => {
  const { workspace, updateProfile, generateCareerRecommendations, loadingFlags, navigate } =
    useNextPath();

  const [form, setForm] = useState<StudentProfile | null>(() =>
    workspace?.profile ? normalizeStudentProfile(workspace.profile) : null
  );

  useEffect(() => {
    if (workspace?.profile) {
      setForm(normalizeStudentProfile(workspace.profile));
    }
  }, [workspace?.profile]);

  if (!form) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile(form);
  };

  const handleSaveAndRefreshCareers = async () => {
    await updateProfile(form);
    await generateCareerRecommendations();
    navigate('discover');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">My Profile</h1>
          <p className="mt-1 text-sm text-slate-400">
            {formatIndianEducationSummary(form)} · Academic Score:{' '}
            <span className="text-slate-200">{formatAcademicPerformance(form)}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <UserCircle2 className="h-4 w-4 text-violet-300" />
          {workspace?.isDemo ? 'Demo Student (India)' : 'Personal Student Profile (India)'}
        </div>
      </div>

      <form onSubmit={handleSave}>
        <GlassCard className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Full Name
              </label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Country
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Dynamic Indian Education Fields */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-950/40 p-4 sm:p-5">
            <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
              Indian Education Pathway & Performance
            </div>
            <IndianEducationFields profile={form} onChange={setForm} compact />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <TagInput
              label="Favorite Subjects"
              values={form.favoriteSubjects}
              onChange={(favoriteSubjects) => setForm({ ...form, favoriteSubjects })}
            />
            <TagInput
              label="Areas of Interest"
              values={form.interests}
              onChange={(interests) => setForm({ ...form, interests })}
            />
            <TagInput
              label="Current Skills"
              values={form.currentSkills}
              onChange={(currentSkills) => setForm({ ...form, currentSkills })}
            />
            <TagInput
              label="Strengths"
              values={form.strengths}
              onChange={(strengths) => setForm({ ...form, strengths })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Preferred Learning Style
              </label>
              <select
                value={form.learningStyle}
                onChange={(e) =>
                  setForm({ ...form, learningStyle: e.target.value as LearningStyle })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white"
              >
                {LEARNING_STYLES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Daily Learning Hours
                </label>
                <span className="font-mono text-xs font-bold text-cyan-300">
                  {form.dailyHours} hrs/day
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={6}
                step={0.5}
                value={form.dailyHours}
                onChange={(e) => setForm({ ...form, dailyHours: Number(e.target.value) })}
                className="mt-3 w-full accent-violet-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Career Ambitions
              </label>
              <textarea
                rows={2}
                value={form.careerAmbitions}
                onChange={(e) => setForm({ ...form, careerAmbitions: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Short-Term Goal
                </label>
                <input
                  type="text"
                  value={form.shortTermGoal}
                  onChange={(e) => setForm({ ...form, shortTermGoal: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Long-Term Goal
                </label>
                <input
                  type="text"
                  value={form.longTermGoal}
                  onChange={(e) => setForm({ ...form, longTermGoal: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800/80 pt-5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-violet-400/50 hover:text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save Profile
            </button>
            <button
              type="button"
              disabled={loadingFlags.careers}
              onClick={handleSaveAndRefreshCareers}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 cursor-pointer"
            >
              {loadingFlags.careers ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Save & Refresh Career Matches
            </button>
          </div>
        </GlassCard>
      </form>
    </div>
  );
};
