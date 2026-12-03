import React, { useState } from 'react';
import {
  BookOpenCheck,
  BotMessageSquare,
  Compass,
  FolderGit2,
  Home,
  LayoutDashboard,
  Map,
  Menu,
  Radar,
  Settings,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react';
import { useNextPath, type AppPage } from '../../context/NextPathContext';
import { ProviderBadge } from '../common/ProviderBadge';

interface NavItem {
  id: AppPage;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover Careers', icon: Compass },
  { id: 'roadmap', label: 'My Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpenCheck },
  { id: 'projects', label: 'Project Studio', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunity Radar', icon: Radar },
  { id: 'agent', label: 'AI Career Agent', icon: BotMessageSquare },
  { id: 'profile', label: 'My Profile', icon: UserCircle2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { page, navigate, workspace, selectedCareer, health, loadDemoStudent, loadingFlags } =
    useNextPath();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: AppPage) => {
    navigate(target);
    setMobileOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-white/5 cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 shadow-lg shadow-indigo-950/60">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">NEXTPATH</div>
            <div className="text-[11px] text-slate-400">Career Intelligence</div>
          </div>
        </button>

        {/* Active Goal Pill */}
        {selectedCareer && (
          <div className="mt-4 rounded-xl border border-violet-500/20 bg-violet-500/[0.08] px-3 py-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
              Primary Goal
            </div>
            <div className="mt-0.5 truncate text-xs font-medium text-slate-100">
              {selectedCareer.title}
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav aria-label="Primary Navigation" className="mt-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/25 to-indigo-600/15 text-white border border-violet-400/30 shadow-sm'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100 border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {item.id === 'agent' && (
                  <span className="ml-auto rounded-full bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="space-y-3 border-t border-slate-800/80 pt-4">
        {!workspace?.isDemo && (
          <button
            type="button"
            disabled={loadingFlags.demo}
            onClick={() => loadDemoStudent()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-violet-400/40 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            {loadingFlags.demo ? 'Loading Demo...' : 'Load Demo Student'}
          </button>
        )}

        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-400 hover:bg-white/5 hover:text-slate-200 cursor-pointer"
        >
          <Home className="h-3.5 w-3.5" />
          Back to Landing Page
        </button>

        <div className="flex items-center justify-between px-1">
          <ProviderBadge provider={health?.aiMode ?? 'demo'} compact />
          <span className="font-mono text-[10px] text-slate-500">
            {health?.persistenceMode === 'firestore' ? 'Firestore' : 'Local Sync'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#050814] text-slate-100">
      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-cyan-500/8 blur-[120px]" />
      </div>

      <div className="relative flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-800/70 bg-[#070B19]/90 backdrop-blur-xl lg:block">
          {SidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 h-full w-72 border-r border-slate-800 bg-[#070B19]">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-3 rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/70 bg-[#050814]/80 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:text-white lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2.5">
                <span className="font-display text-sm font-semibold text-white sm:text-base">
                  {NAV_ITEMS.find((i) => i.id === page)?.label ?? 'NEXTPATH'}
                </span>
                {workspace?.isDemo && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                    Demo Student: {workspace.profile.name}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {workspace?.isDemo && (
                <button
                  type="button"
                  onClick={() => navigate('onboarding')}
                  className="hidden rounded-lg border border-violet-400/30 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20 sm:inline-flex cursor-pointer"
                >
                  Create My Own Profile
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('agent')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-950/50 transition hover:from-violet-500 hover:to-indigo-500 cursor-pointer"
              >
                <BotMessageSquare className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ask Career Agent</span>
                <span className="sm:hidden">Agent</span>
              </button>
            </div>
          </header>

          {/* Main Content */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
