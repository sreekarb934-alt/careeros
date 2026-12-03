import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BotMessageSquare,
  CheckCircle2,
  Compass,
  FolderGit2,
  Layers,
  Map,
  Play,
  Radar,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import { GlassCard } from '../components/common/GlassCard';
import { ProgressRing } from '../components/charts/ProgressRing';

const PREVIEW_ROADMAP = {
  '30-day': [
    { title: 'Python Scientific Stack (NumPy & Pandas)', time: '12 days', tag: 'Core Skill', done: true },
    { title: 'Core DSA for Campus Coding Assessments', time: 'Ongoing', tag: 'Placement Prep', done: false },
    { title: 'HTML/CSS to Interactive JS + FastAPI', time: '14 days', tag: 'Full-Stack AI', done: false },
  ],
  '90-day': [
    { title: 'Build CampusNotes AI Study Assistant', time: '3 weeks', tag: 'Flagship Build', done: false },
    { title: 'Smart India Hackathon / Buildathon Sprint', time: '2 weeks', tag: 'Competition', done: false },
  ],
  '6-month': [
    { title: '3rd-Year Summer Internship Applications', time: '5 weeks', tag: 'India Internships', done: false },
    { title: 'CS Core (DBMS, OS) & System Design Prep', time: '4 weeks', tag: 'Readiness', done: false },
  ],
};

const AGENT_PREVIEW_PROMPTS = [
  {
    q: 'B.Tech CSE 2nd year — how do I land an AI internship?',
    a: 'Protect your CGPA (>= 8.0), ship 2 deployed AI projects like CampusNotes AI, and pair 45 min/day of DSA with targeted Bengaluru/Hyderabad startup applications.',
  },
  {
    q: 'Class 10 student — which stream should I choose?',
    a: 'Pick MPC for B.Tech, AI/ML & Data Science; BiPC for MBBS, B.Pharm & Biotech; or MEC/CEC for CA, Finance & BBA. Your favorite subjects help decode the best fit.',
  },
  {
    q: 'Diploma CS — can I transition into AI Engineering?',
    a: 'Yes! Build strong Python + Linear Algebra projects now, and use State ECET lateral entry into B.Tech 2nd year or showcase deployed FastAPI + AI builds.',
  },
];

export const LandingPage: React.FC = () => {
  const { navigate, loadDemoStudent, loadingFlags, workspace } = useNextPath();
  const [previewHorizon, setPreviewHorizon] = useState<'30-day' | '90-day' | '6-month'>('30-day');
  const [previewItems, setPreviewItems] = useState(PREVIEW_ROADMAP);
  const [activeAgentIdx, setActiveAgentIdx] = useState(0);

  const togglePreviewItem = (horizon: '30-day' | '90-day' | '6-month', title: string) => {
    setPreviewItems((prev) => ({
      ...prev,
      [horizon]: prev[horizon].map((item) =>
        item.title === title ? { ...item, done: !item.done } : item
      ),
    }));
  };

  const handlePrimaryCta = () => {
    if (workspace?.hasCompletedOnboarding && !workspace.isDemo) {
      navigate('overview');
    } else {
      navigate('onboarding');
    }
  };

  const scrollToExplore = () => {
    document.getElementById('explore-nextpath')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050814] text-slate-100">
      {/* Ambient Background Layers */}
      <div className="pointer-events-none absolute inset-0 bg-np-grid opacity-70" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[540px] w-[840px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-violet-600/20 via-indigo-500/15 to-cyan-500/15 blur-[130px]" />

      {/* Top Navigation */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 shadow-lg shadow-indigo-950/50">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-white">NEXTPATH</span>
            <span className="ml-2 hidden rounded-full border border-violet-400/25 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-200 sm:inline-block">
              AI CAREER INTELLIGENCE
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={scrollToExplore}
            className="hidden rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:text-white sm:inline-flex cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            disabled={loadingFlags.demo}
            onClick={() => loadDemoStudent()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20 cursor-pointer disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {loadingFlags.demo ? 'Loading...' : 'Explore Demo'}
          </button>
          <button
            type="button"
            onClick={handlePrimaryCta}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
          >
            {workspace?.hasCompletedOnboarding && !workspace.isDemo
              ? 'Open Workspace'
              : 'Discover My Future'}
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-200">
              <Zap className="h-3.5 w-3.5 text-cyan-300" />
              Your Future. Decoded.
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              Your Future Isn&apos;t a Guess.{' '}
              <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                It&apos;s a Strategy.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Meet the AI career intelligence system that understands your potential, builds your
              roadmap, and helps you become who you want to be.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-950/60 transition hover:brightness-110 cursor-pointer"
              >
                Discover My Future
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={scrollToExplore}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800/70 cursor-pointer"
              >
                Explore NEXTPATH
              </button>
              <button
                type="button"
                disabled={loadingFlags.demo}
                onClick={() => loadDemoStudent()}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-3.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Explore Demo
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-6">
              <div>
                <div className="font-display text-lg font-bold text-white">3 Matched Paths</div>
                <div className="text-xs text-slate-400">Tailored to your real profile</div>
              </div>
              <div>
                <div className="font-display text-lg font-bold text-white">4 Horizons</div>
                <div className="text-xs text-slate-400">30d to long-term milestones</div>
              </div>
              <div>
                <div className="font-display text-lg font-bold text-white">1 AI Strategist</div>
                <div className="text-xs text-slate-400">Context-aware daily guidance</div>
              </div>
            </div>
          </motion.div>

          {/* Animated Hero Cockpit Visual */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-6"
          >
            <div className="relative">
              <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-violet-600/20 via-indigo-500/10 to-cyan-500/20 blur-2xl" />
              <GlassCard className="relative overflow-hidden border-violet-400/20 p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="font-mono text-xs text-slate-300">
                      NEXTPATH INTELLIGENCE COCKPIT
                    </span>
                  </div>
                  <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[11px] text-violet-200">
                    SAMPLE PREVIEW
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-7 space-y-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                      <div className="text-[11px] uppercase tracking-wider text-cyan-300">
                        Your Next Move · B.Tech CSE 2nd Year
                      </div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        Ship CampusNotes AI FastAPI Endpoint
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                        <span className="rounded bg-violet-500/20 px-2 py-0.5 text-violet-200">
                          8.2 CGPA (10-pt)
                        </span>
                        <span>30-Day AI Priority</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Skill Gap Closure</span>
                        <span className="font-mono text-cyan-300">3 / 7 Core Ready</span>
                      </div>
                      <div className="mt-2.5 space-y-2">
                        {[
                          { name: 'Python & C Foundations', pct: 75 },
                          { name: 'HTML / CSS to JS & APIs', pct: 52 },
                          { name: 'ML & RAG Systems', pct: 25 },
                        ].map((bar) => (
                          <div key={bar.name}>
                            <div className="flex justify-between text-[11px] text-slate-300">
                              <span>{bar.name}</span>
                              <span className="font-mono">{bar.pct}%</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                                style={{ width: `${bar.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      Career Readiness
                    </div>
                    <div className="my-3 flex justify-center">
                      <ProgressRing value={74} size={108} sublabel="Indicative" />
                    </div>
                    <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-200">
                      AI & Machine Learning Engineer
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How NEXTPATH Works */}
      <section id="explore-nextpath" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="font-mono text-xs uppercase tracking-widest text-cyan-300">
            How NEXTPATH Works
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            From scattered tabs to one connected strategy.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Decode Your Potential',
              desc: 'Share your academic stream, favorite subjects, skills, strengths, and daily study hours through a calm, conversational onboarding flow.',
              icon: Compass,
            },
            {
              step: '02',
              title: 'Architect Your Roadmap',
              desc: 'Compare 3 personalized career paths with real skill-gap diffs, then generate an editable 30-day to long-term execution roadmap.',
              icon: Map,
            },
            {
              step: '03',
              title: 'Execute With Your AI Strategist',
              desc: 'Track Today’s Learning Mission, build portfolio-grade projects, spot matching hackathons & internships, and ask your context-aware AI Agent anytime.',
              icon: BotMessageSquare,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard key={item.step} hover className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs text-slate-500">{item.step}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Target,
              title: 'AI Career Discovery Engine',
              desc: 'Grounded recommendations with indicative fit estimates, required skills, progression ladders, and exact missing skills.',
            },
            {
              icon: Layers,
              title: 'Multi-Horizon Roadmap',
              desc: 'Switch seamlessly between 30-day action sprints, 90-day growth plans, 6-month goals, and long-term milestones.',
            },
            {
              icon: CheckCircle2,
              title: 'Learn & Upskill Planner',
              desc: 'Visual skill-gap radar plus a realistic daily mission calibrated to the exact hours you have available.',
            },
            {
              icon: FolderGit2,
              title: 'Project Builder Studio',
              desc: 'Beginner, intermediate, and advanced project blueprints complete with problem statements and step-by-step plans.',
            },
            {
              icon: Radar,
              title: 'Opportunity Radar',
              desc: 'Curated sample hackathons, internships, fellowships, and competitions ranked against your skill profile.',
            },
            {
              icon: BotMessageSquare,
              title: 'Context-Aware Career Agent',
              desc: 'Streams tailored advice using your real roadmap, projects, and skill gaps — and proposes actionable updates.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <GlassCard key={feat.title} hover padding="sm" className="p-5">
                <Icon className="h-5 w-5 text-cyan-300" />
                <h3 className="mt-3 font-display text-base font-semibold text-white">{feat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{feat.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Interactive Roadmap & AI Agent Previews */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Roadmap Preview */}
          <GlassCard className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-violet-300">
                  Interactive Preview
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  Adaptive Career Roadmap
                </h3>
              </div>
              <div className="flex rounded-xl border border-slate-800 bg-slate-950/70 p-1">
                {(['30-day', '90-day', '6-month'] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setPreviewHorizon(h)}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      previewHorizon === h
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {previewItems[previewHorizon].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => togglePreviewItem(previewHorizon, item.title)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/50 px-4 py-3 text-left transition hover:border-violet-400/35 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        item.done ? 'text-emerald-400' : 'text-slate-600'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-medium text-slate-100">{item.title}</div>
                      <div className="text-xs text-slate-400">
                        {item.tag} · Est. {item.time}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      item.done
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.done ? 'Done' : 'Upcoming'}
                  </span>
                </button>
              ))}
            </div>
          </GlassCard>

          {/* AI Assistant Preview */}
          <GlassCard className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                AI Career Strategist Preview
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                Guidance grounded in your real state.
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {AGENT_PREVIEW_PROMPTS.map((item, idx) => (
                  <button
                    key={item.q}
                    type="button"
                    onClick={() => setActiveAgentIdx(idx)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition cursor-pointer ${
                      activeAgentIdx === idx
                        ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-100'
                        : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.q}
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                  <BotMessageSquare className="h-4 w-4" />
                  NEXTPATH Agent
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {AGENT_PREVIEW_PROMPTS[activeAgentIdx].a}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs text-slate-400">
              <span>Reads profile, roadmap & gaps</span>
              <button
                type="button"
                onClick={() => loadDemoStudent()}
                className="font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Try Live in Demo →
              </button>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Personalized Intelligence + Final CTA */}
      <section className="relative z-10 mx-auto max-w-5xl px-4 pb-24 pt-10 text-center sm:px-6">
        <GlassCard className="border-violet-400/25 bg-gradient-to-b from-violet-950/30 to-slate-950/80 px-6 py-12 sm:px-12">
          <div className="mx-auto max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-violet-300">
              Personalized Intelligence
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              Built around your hours, your skills, and your ambition.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Whether you have 1 hour a day between classes or 4 hours for an intense internship
              sprint, NEXTPATH adapts every milestone, daily mission, and project recommendation to
              keep you moving forward without burnout.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('onboarding')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-950/60 transition hover:brightness-110 cursor-pointer"
              >
                Discover My Future
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={loadingFlags.demo}
                onClick={() => loadDemoStudent()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-white cursor-pointer"
              >
                <Play className="h-4 w-4 text-cyan-300" />
                Explore Demo Student
              </button>
            </div>
          </div>
        </GlassCard>
      </section>
    </div>
  );
};
