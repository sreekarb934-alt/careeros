import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Loader2, Play, Sparkles } from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import { normalizeStudentProfile } from '../data/indianEducation';
import type { LearningStyle, StudentProfile } from '../types/domain';
import { GlassCard } from '../components/common/GlassCard';
import { IndianEducationFields } from '../components/common/IndianEducationFields';
import { TagInput } from '../components/common/TagInput';

const STEPS = [
  { id: 0, title: 'Academic Identity (India)', subtitle: 'Tell NEXTPATH your school, board, intermediate, diploma, or degree pathway.' },
  { id: 1, title: 'Curiosity & Subjects', subtitle: 'What subjects and fields pull your attention naturally?' },
  { id: 2, title: 'Skills & Strengths', subtitle: 'What tools and capabilities do you already bring?' },
  { id: 3, title: 'Learning Rhythm', subtitle: 'How and how much can you realistically invest daily?' },
  { id: 4, title: 'Ambitions & Goals', subtitle: 'Where do you want this trajectory to take you?' },
];

const LEARNING_STYLES: { value: LearningStyle; desc: string }[] = [
  { value: 'Hands-on Projects', desc: 'Learn fastest by building real tools and shipping code.' },
  { value: 'Visual & Interactive', desc: 'Prefer diagrams, interactive sandboxes, and visual intuition.' },
  { value: 'Structured Courses & Reading', desc: 'Thrive on systematic curricula, NCERT/textbooks, and notes.' },
  { value: 'Mixed / Balanced', desc: 'Blend short theory blocks with practical weekly builds.' },
];

export const OnboardingPage: React.FC = () => {
  const { workspace, completeOnboarding, loadDemoStudent, loadingFlags, navigate } = useNextPath();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<StudentProfile>(() => {
    const base = normalizeStudentProfile(workspace?.isDemo ? undefined : workspace?.profile);
    if (workspace?.isDemo) {
      return {
        ...base,
        name: '',
        branchOrStream: '',
        favoriteSubjects: [],
        interests: [],
        currentSkills: [],
        strengths: [],
        careerAmbitions: '',
        shortTermGoal: '',
        longTermGoal: '',
      };
    }
    return base;
  });

  const validateStep = (): boolean => {
    setError(null);
    if (step === 0) {
      if (!form.name.trim()) {
        setError('Please enter your name so NEXTPATH can personalize your workspace.');
        return false;
      }
      const needsBranch =
        form.educationLevel !== 'School Education' &&
        form.educationLevel !== 'Intermediate Education';
      if (needsBranch && !form.branchOrStream.trim() && !form.degreeOrStream.trim()) {
        setError('Please specify your degree, stream, or specialization.');
        return false;
      }
    } else if (step === 1) {
      if (form.interests.length === 0 && form.favoriteSubjects.length === 0) {
        setError('Add at least one favorite subject or area of interest.');
        return false;
      }
    } else if (step === 2) {
      if (form.currentSkills.length === 0 && form.strengths.length === 0) {
        setError('Add at least one current skill or personal strength.');
        return false;
      }
    } else if (step === 4) {
      if (!form.careerAmbitions.trim() && !form.shortTermGoal.trim()) {
        setError('Share a short-term goal or career ambition to anchor your AI recommendations.');
        return false;
      }
    }
    return true;
  };

  const handleNext = async () => {
    if (!validateStep()) return;
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      await completeOnboarding(form);
    }
  };

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="relative min-h-screen bg-[#050814] px-4 py-8 text-slate-100 sm:px-6">
      <div className="pointer-events-none fixed inset-0 bg-np-grid opacity-50" />
      <div className="pointer-events-none fixed left-1/2 top-0 h-96 w-[640px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[140px]" />

      <div className="relative mx-auto max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-violet-400" />
            <span className="font-display font-bold text-white">NEXTPATH</span>
          </button>
          <button
            type="button"
            disabled={loadingFlags.demo}
            onClick={() => loadDemoStudent()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
          >
            <Play className="h-3 w-3" />
            Load Demo Student (Arjun)
          </button>
        </div>

        {/* Stepper & Progress */}
        <div className="mt-8">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono text-cyan-300">
              STEP {step + 1} OF {STEPS.length}
            </span>
            <span>{Math.round(progressPct)}% Complete</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-900">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35 }}
            />
          </div>
        </div>

        {/* Card */}
        <GlassCard className="mt-6 border-violet-400/20" padding="lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
            >
              <h1 className="font-display text-2xl font-bold text-white">{STEPS[step].title}</h1>
              <p className="mt-1 text-sm text-slate-400">{STEPS[step].subtitle}</p>

              <div className="mt-6 space-y-5">
                {step === 0 && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Your Name
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g., Ananya Reddy / Arjun Verma"
                        className="mt-2 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>

                    <IndianEducationFields profile={form} onChange={setForm} />
                  </>
                )}

                {step === 1 && (
                  <>
                    <TagInput
                      label="Favorite Subjects"
                      values={form.favoriteSubjects}
                      onChange={(favoriteSubjects) => setForm({ ...form, favoriteSubjects })}
                      suggestions={[
                        'Mathematics',
                        'Physics',
                        'Chemistry',
                        'Biology',
                        'Computer Science',
                        'Data Structures',
                        'Economics',
                        'Accountancy',
                        'UI/UX Design',
                      ]}
                      placeholder="Add a subject and press Enter..."
                    />
                    <TagInput
                      label="Areas of Interest"
                      values={form.interests}
                      onChange={(interests) => setForm({ ...form, interests })}
                      suggestions={[
                        'Artificial Intelligence & Machine Learning',
                        'Full-Stack Software Engineering',
                        'Data Science & Analytics',
                        'Cloud & DevOps',
                        'Cybersecurity',
                        'Medicine & Healthcare',
                        'Product Management & Startups',
                        'Finance & Consulting',
                        'UI/UX Design',
                        'Robotics & Embedded Systems',
                      ]}
                      placeholder="Add an interest and press Enter..."
                    />
                  </>
                )}

                {step === 2 && (
                  <>
                    <TagInput
                      label="Current Skills"
                      values={form.currentSkills}
                      onChange={(currentSkills) => setForm({ ...form, currentSkills })}
                      suggestions={[
                        'Python',
                        'C',
                        'C++',
                        'Java',
                        'HTML',
                        'CSS',
                        'JavaScript',
                        'React',
                        'SQL',
                        'Excel',
                        'Figma',
                        'Git',
                      ]}
                      placeholder="Add a technical, academic, or domain skill..."
                    />
                    <TagInput
                      label="Personal Strengths"
                      values={form.strengths}
                      onChange={(strengths) => setForm({ ...form, strengths })}
                      suggestions={[
                        'Analytical Thinking',
                        'Problem Solving',
                        'Rapid Self-Learner',
                        'Communication & Teamwork',
                        'Numerical Accuracy',
                        'Creative Design',
                      ]}
                      placeholder="Add a strength..."
                    />
                  </>
                )}

                {step === 3 && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Preferred Learning Style
                      </label>
                      <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {LEARNING_STYLES.map((opt) => {
                          const selected = form.learningStyle === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setForm({ ...form, learningStyle: opt.value })}
                              className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                                selected
                                  ? 'border-violet-400/60 bg-violet-500/15'
                                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-white">{opt.value}</span>
                                {selected && <Check className="h-4 w-4 text-cyan-300" />}
                              </div>
                              <p className="mt-1 text-xs text-slate-400">{opt.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                          Available Learning Hours Per Day
                        </label>
                        <span className="font-mono text-sm font-bold text-cyan-300">
                          {form.dailyHours} hrs / day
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
                      <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                        <span>0.5 hr (Micro-sprint)</span>
                        <span>2.5 hrs (Balanced)</span>
                        <span>6 hrs (Intensive)</span>
                      </div>
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Career Ambitions
                      </label>
                      <textarea
                        rows={2}
                        value={form.careerAmbitions}
                        onChange={(e) => setForm({ ...form, careerAmbitions: e.target.value })}
                        placeholder="e.g., Become an AI Engineer, crack a top product internship, or choose the right stream after Class 10."
                        className="mt-2 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Short-Term Goal (Next 3–6 Months)
                      </label>
                      <input
                        type="text"
                        value={form.shortTermGoal}
                        onChange={(e) => setForm({ ...form, shortTermGoal: e.target.value })}
                        placeholder="e.g., Score 90%+ in boards, ship 2 AI projects, or get a summer internship"
                        className="mt-2 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Long-Term Goal (1–3 Years)
                      </label>
                      <input
                        type="text"
                        value={form.longTermGoal}
                        onChange={(e) => setForm({ ...form, longTermGoal: e.target.value })}
                        placeholder="e.g., Become an AI Engineer, Software Engineer, Doctor, or Product Manager"
                        className="mt-2 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  </>
                )}
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="mt-8 flex items-center justify-between border-t border-slate-800/80 pt-5">
                <button
                  type="button"
                  disabled={step === 0 || loadingFlags.careers}
                  onClick={() => {
                    setError(null);
                    setStep((s) => Math.max(0, s - 1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>

                <button
                  type="button"
                  disabled={loadingFlags.careers}
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 cursor-pointer"
                >
                  {loadingFlags.careers ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Decoding Your Paths...
                    </>
                  ) : step === STEPS.length - 1 ? (
                    <>
                      Generate My Career Matches
                      <Sparkles className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </GlassCard>
      </div>
    </div>
  );
};
