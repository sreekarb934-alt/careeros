import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Loader2, Sparkles } from 'lucide-react';
import { NextPathProvider, useNextPath } from './context/NextPathContext';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/common/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CareerDiscoveryPage } from './pages/CareerDiscoveryPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { LearnUpskillPage } from './pages/LearnUpskillPage';
import { ProjectStudioPage } from './pages/ProjectStudioPage';
import { OpportunityRadarPage } from './pages/OpportunityRadarPage';
import { CareerAgentPage } from './pages/CareerAgentPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

const PageRouter: React.FC = () => {
  const { page, isInitializing, workspace } = useNextPath();
  const reducedMotion = workspace?.preferences.reducedMotion ?? false;

  if (isInitializing && !workspace) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#050814] text-slate-200">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg">
          <Sparkles className="h-6 w-6 text-white" />
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
          Initializing NEXTPATH Workspace...
        </div>
      </div>
    );
  }

  const renderWorkspacePage = () => {
    switch (page) {
      case 'overview':
        return <DashboardPage />;
      case 'discover':
        return <CareerDiscoveryPage />;
      case 'roadmap':
        return <RoadmapPage />;
      case 'learn':
        return <LearnUpskillPage />;
      case 'projects':
        return <ProjectStudioPage />;
      case 'opportunities':
        return <OpportunityRadarPage />;
      case 'agent':
        return <CareerAgentPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'user' : 'never'}>
      <div className={reducedMotion ? 'reduced-motion' : ''}>
        <ToastContainer />
        {page === 'landing' ? (
          <LandingPage />
        ) : page === 'onboarding' ? (
          <OnboardingPage />
        ) : (
          <AppShell>
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {renderWorkspacePage()}
              </motion.div>
            </AnimatePresence>
          </AppShell>
        )}
      </div>
    </MotionConfig>
  );
};

export function App() {
  return (
    <NextPathProvider>
      <PageRouter />
    </NextPathProvider>
  );
}

export default App;
