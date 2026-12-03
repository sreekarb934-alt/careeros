import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { normalizeStudentProfile } from '../data/indianEducation';
import { apiClient } from '../services/apiClient';
import {
  clearCachedWorkspace,
  getOrCreateSessionId,
  loadCachedWorkspace,
  saveCachedWorkspace,
} from '../services/localCache';
import type {
  CareerRecommendation,
  ChatMessage,
  DailyMissionTask,
  HealthStatus,
  MilestoneStatus,
  PortfolioStatus,
  RoadmapMilestone,
  StudentProfile,
  StudentWorkspace,
  UserPreferences,
} from '../types/domain';

export type AppPage =
  | 'landing'
  | 'onboarding'
  | 'overview'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'projects'
  | 'opportunities'
  | 'agent'
  | 'profile'
  | 'settings';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'error';
}

interface NextPathContextValue {
  page: AppPage;
  navigate: (target: AppPage) => void;
  workspace: StudentWorkspace | null;
  selectedCareer: CareerRecommendation | null;
  health: HealthStatus | null;
  isInitializing: boolean;
  loadingFlags: {
    careers: boolean;
    roadmap: boolean;
    learning: boolean;
    projects: boolean;
    demo: boolean;
  };
  toasts: ToastItem[];
  notify: (title: string, description?: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  loadDemoStudent: () => Promise<void>;
  resetWorkspace: () => Promise<void>;
  completeOnboarding: (profile: StudentProfile) => Promise<void>;
  updateProfile: (profile: StudentProfile) => Promise<void>;
  generateCareerRecommendations: () => Promise<void>;
  selectCareer: (careerId: string) => Promise<void>;
  generateRoadmap: () => Promise<void>;
  updateMilestoneStatus: (milestoneId: string, status: MilestoneStatus) => void;
  editMilestone: (milestoneId: string, updates: Partial<Omit<RoadmapMilestone, 'id'>>) => void;
  addMilestone: (milestone: Omit<RoadmapMilestone, 'id'>) => void;
  deleteMilestone: (milestoneId: string) => void;
  generateLearningPlan: () => Promise<void>;
  toggleDailyTask: (taskId: string) => void;
  addDailyTask: (task: Omit<DailyMissionTask, 'id' | 'completed'>) => void;
  generateProjects: () => Promise<void>;
  updateProjectStatus: (projectId: string, status: PortfolioStatus, savedToRoadmap?: boolean) => void;
  toggleOpportunityBookmark: (opportunityId: string) => void;
  setChatHistory: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  confirmProposedAction: (messageId: string) => void;
  dismissProposedAction: (messageId: string) => void;
  updatePreferences: (partial: Partial<UserPreferences>) => void;
}

const VALID_PAGES = new Set<AppPage>([
  'landing',
  'onboarding',
  'overview',
  'discover',
  'roadmap',
  'learn',
  'projects',
  'opportunities',
  'agent',
  'profile',
  'settings',
]);

function readPageFromHash(): AppPage {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as AppPage;
  return VALID_PAGES.has(hash) ? hash : 'landing';
}

const NextPathContext = createContext<NextPathContextValue | null>(null);

export const NextPathProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId] = useState<string>(() => getOrCreateSessionId());
  const [page, setPage] = useState<AppPage>(() => readPageFromHash());
  const [workspace, setWorkspace] = useState<StudentWorkspace | null>(() => loadCachedWorkspace(sessionId));
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [loadingFlags, setLoadingFlags] = useState({
    careers: false,
    roadmap: false,
    learning: false,
    projects: false,
    demo: false,
  });

  const saveTimerRef = useRef<number | null>(null);
  const latestWorkspaceRef = useRef<StudentWorkspace | null>(workspace);
  latestWorkspaceRef.current = workspace;

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, variant: ToastItem['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const navigate = useCallback((target: AppPage) => {
    setPage(target);
    window.location.hash = target === 'landing' ? '' : `#/${target}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setPage(readPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const persistWorkspace = useCallback((next: StudentWorkspace) => {
    saveCachedWorkspace(next);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      apiClient.saveSession(next).catch((err) => {
        console.warn('[NextPath] Remote save warning:', err);
      });
    }, 200);
  }, []);

  useEffect(() => {
    const flushPendingSave = () => {
      if (saveTimerRef.current && latestWorkspaceRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
        try {
          navigator.sendBeacon?.(
            `/api/session/${encodeURIComponent(latestWorkspaceRef.current.sessionId)}`,
            new Blob([JSON.stringify(latestWorkspaceRef.current)], { type: 'application/json' })
          );
        } catch {
          // Best-effort beacon; PUT also handles normal saves
        }
      }
    };
    window.addEventListener('beforeunload', flushPendingSave);
    return () => window.removeEventListener('beforeunload', flushPendingSave);
  }, []);

  const updateWorkspace = useCallback(
    (updater: (prev: StudentWorkspace) => StudentWorkspace) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        const next = {
          ...updater(prev),
          lastSavedAt: new Date().toISOString(),
        };
        persistWorkspace(next);
        return next;
      });
    },
    [persistWorkspace]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [healthRes, sessionRes] = await Promise.all([
          apiClient.getHealth().catch(() => null),
          apiClient.getSession(sessionId).catch(() => null),
        ]);
        if (!active) return;
        if (healthRes) setHealth(healthRes);

        const cached = loadCachedWorkspace(sessionId);
        if (sessionRes) {
          const cachedTime = cached?.lastSavedAt ? Date.parse(cached.lastSavedAt) : 0;
          const serverTime = sessionRes.lastSavedAt ? Date.parse(sessionRes.lastSavedAt) : 0;
          const useCached =
            Boolean(cached) &&
            ((cached!.hasCompletedOnboarding && !sessionRes.hasCompletedOnboarding) ||
              cachedTime > serverTime);

          const chosenRaw = useCached && cached ? cached : sessionRes;
          const chosen: StudentWorkspace = {
            ...chosenRaw,
            profile: normalizeStudentProfile(chosenRaw.profile),
          };
          setWorkspace(chosen);
          saveCachedWorkspace(chosen);
          if (useCached && cached) {
            apiClient.saveSession(chosen).catch(() => {});
          }
        } else if (cached) {
          setWorkspace({
            ...cached,
            profile: normalizeStudentProfile(cached.profile),
          });
        }
      } finally {
        if (active) setIsInitializing(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionId]);

  const selectedCareer = useMemo(() => {
    if (!workspace || !workspace.selectedCareerId) return null;
    return workspace.careerRecommendations.find((c) => c.id === workspace.selectedCareerId) ?? null;
  }, [workspace]);

  const loadDemoStudent = useCallback(async () => {
    setLoadingFlags((f) => ({ ...f, demo: true }));
    try {
      const demo = await apiClient.loadDemoStudent(sessionId);
      setWorkspace(demo);
      saveCachedWorkspace(demo);
      notify('Demo Student Loaded', 'Exploring Arjun’s Indian B.Tech CSE career workspace.', 'info');
      navigate('overview');
    } catch (err) {
      notify('Could not load demo', (err as Error).message, 'error');
    } finally {
      setLoadingFlags((f) => ({ ...f, demo: false }));
    }
  }, [navigate, notify, sessionId]);

  const resetWorkspace = useCallback(async () => {
    clearCachedWorkspace(sessionId);
    await apiClient.deleteSession(sessionId).catch(() => {});
    const fresh = await apiClient.getSession(sessionId);
    setWorkspace(fresh);
    saveCachedWorkspace(fresh);
    notify('Workspace Reset', 'Started a clean student profile.', 'info');
    navigate('onboarding');
  }, [navigate, notify, sessionId]);

  const generateCareerRecommendations = useCallback(async () => {
    if (!workspace) return;
    setLoadingFlags((f) => ({ ...f, careers: true }));
    try {
      const result = await apiClient.generateCareers(workspace.profile);
      updateWorkspace((prev) => ({
        ...prev,
        careerRecommendations: result.recommendations,
        recommendationsProvider: result.aiProvider,
      }));
      notify('Career Paths Decoded', 'Generated 3 personalized recommendations for your profile.');
    } catch (err) {
      notify('Career generation failed', (err as Error).message, 'error');
    } finally {
      setLoadingFlags((f) => ({ ...f, careers: false }));
    }
  }, [notify, updateWorkspace, workspace]);

  const completeOnboarding = useCallback(
    async (profile: StudentProfile) => {
      if (!workspace) return;
      const updatedProfile: StudentProfile = {
        ...profile,
        updatedAt: new Date().toISOString(),
      };
      setLoadingFlags((f) => ({ ...f, careers: true }));
      try {
        const result = await apiClient.generateCareers(updatedProfile);
        const next: StudentWorkspace = {
          ...workspace,
          isDemo: false,
          hasCompletedOnboarding: true,
          profile: updatedProfile,
          careerRecommendations: result.recommendations,
          recommendationsProvider: result.aiProvider,
          selectedCareerId: null,
          roadmap: null,
          learningPlan: null,
          projects: [],
          projectsProvider: null,
          lastSavedAt: new Date().toISOString(),
        };
        setWorkspace(next);
        persistWorkspace(next);
        notify('Profile Created', 'Your personalized career matches are ready.');
        navigate('discover');
      } catch (err) {
        notify('Onboarding save failed', (err as Error).message, 'error');
      } finally {
        setLoadingFlags((f) => ({ ...f, careers: false }));
      }
    },
    [navigate, notify, persistWorkspace, workspace]
  );

  const updateProfile = useCallback(
    async (profile: StudentProfile) => {
      updateWorkspace((prev) => ({
        ...prev,
        isDemo: false,
        hasCompletedOnboarding: true,
        profile: { ...profile, updatedAt: new Date().toISOString() },
      }));
      notify('Profile Updated', 'Saved your updated student preferences.');
    },
    [notify, updateWorkspace]
  );

  const selectCareer = useCallback(
    async (careerId: string) => {
      if (!workspace) return;
      if (workspace.selectedCareerId === careerId && workspace.roadmap) {
        navigate('overview');
        return;
      }
      const target = workspace.careerRecommendations.find((c) => c.id === careerId);
      if (!target) return;

      updateWorkspace((prev) => ({
        ...prev,
        selectedCareerId: careerId,
      }));

      setLoadingFlags((f) => ({ ...f, roadmap: true, learning: true, projects: true }));
      try {
        const [roadmap, learningPlan, projectsRes] = await Promise.all([
          apiClient.generateRoadmap(workspace.profile, target),
          apiClient.generateLearningPlan(workspace.profile, target),
          apiClient.generateProjects(workspace.profile, target, target.missingSkills),
        ]);

        updateWorkspace((prev) => ({
          ...prev,
          selectedCareerId: careerId,
          roadmap,
          learningPlan,
          projects: projectsRes.projects,
          projectsProvider: projectsRes.aiProvider,
        }));
        notify(
          `Goal Set: ${target.title}`,
          'Generated your tailored roadmap, learning plan, and project blueprints.'
        );
        navigate('overview');
      } catch (err) {
        notify('Career activation warning', (err as Error).message, 'error');
      } finally {
        setLoadingFlags((f) => ({ ...f, roadmap: false, learning: false, projects: false }));
      }
    },
    [navigate, notify, updateWorkspace, workspace]
  );

  const generateRoadmap = useCallback(async () => {
    if (!workspace || !selectedCareer) return;
    setLoadingFlags((f) => ({ ...f, roadmap: true }));
    try {
      const roadmap = await apiClient.generateRoadmap(workspace.profile, selectedCareer);
      updateWorkspace((prev) => ({ ...prev, roadmap }));
      notify('Roadmap Refreshed', `Updated milestones for ${selectedCareer.title}.`);
    } catch (err) {
      notify('Roadmap generation failed', (err as Error).message, 'error');
    } finally {
      setLoadingFlags((f) => ({ ...f, roadmap: false }));
    }
  }, [notify, selectedCareer, updateWorkspace, workspace]);

  const updateMilestoneStatus = useCallback(
    (milestoneId: string, status: MilestoneStatus) => {
      updateWorkspace((prev) => {
        if (!prev.roadmap) return prev;
        return {
          ...prev,
          roadmap: {
            ...prev.roadmap,
            milestones: prev.roadmap.milestones.map((m) =>
              m.id === milestoneId ? { ...m, status } : m
            ),
          },
        };
      });
    },
    [updateWorkspace]
  );

  const editMilestone = useCallback(
    (milestoneId: string, updates: Partial<Omit<RoadmapMilestone, 'id'>>) => {
      updateWorkspace((prev) => {
        if (!prev.roadmap) return prev;
        return {
          ...prev,
          roadmap: {
            ...prev.roadmap,
            milestones: prev.roadmap.milestones.map((m) =>
              m.id === milestoneId ? { ...m, ...updates } : m
            ),
          },
        };
      });
      notify('Milestone Updated', 'Saved your roadmap milestone changes.');
    },
    [notify, updateWorkspace]
  );

  const addMilestone = useCallback(
    (milestone: Omit<RoadmapMilestone, 'id'>) => {
      updateWorkspace((prev) => {
        if (!prev.roadmap) return prev;
        const created: RoadmapMilestone = {
          ...milestone,
          id: `ms-custom-${Date.now()}`,
          isCustom: true,
        };
        return {
          ...prev,
          roadmap: {
            ...prev.roadmap,
            milestones: [...prev.roadmap.milestones, created],
          },
        };
      });
      notify('Milestone Added', `"${milestone.title}" added to your roadmap.`);
    },
    [notify, updateWorkspace]
  );

  const deleteMilestone = useCallback(
    (milestoneId: string) => {
      updateWorkspace((prev) => {
        if (!prev.roadmap) return prev;
        return {
          ...prev,
          roadmap: {
            ...prev.roadmap,
            milestones: prev.roadmap.milestones.filter((m) => m.id !== milestoneId),
          },
        };
      });
      notify('Milestone Removed', undefined, 'info');
    },
    [notify, updateWorkspace]
  );

  const generateLearningPlan = useCallback(async () => {
    if (!workspace || !selectedCareer) return;
    setLoadingFlags((f) => ({ ...f, learning: true }));
    try {
      const learningPlan = await apiClient.generateLearningPlan(workspace.profile, selectedCareer);
      updateWorkspace((prev) => ({ ...prev, learningPlan }));
      notify('Learning Plan Refreshed', 'Skill gaps and Today’s Mission updated.');
    } catch (err) {
      notify('Learning plan failed', (err as Error).message, 'error');
    } finally {
      setLoadingFlags((f) => ({ ...f, learning: false }));
    }
  }, [notify, selectedCareer, updateWorkspace, workspace]);

  const toggleDailyTask = useCallback(
    (taskId: string) => {
      updateWorkspace((prev) => {
        if (!prev.learningPlan) return prev;
        let deltaMinutes = 0;
        const dailyMission = prev.learningPlan.dailyMission.map((t) => {
          if (t.id !== taskId) return t;
          const nextCompleted = !t.completed;
          deltaMinutes = nextCompleted ? t.durationMinutes : -t.durationMinutes;
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        });
        const todayIdx = (new Date().getDay() + 6) % 7;
        const weeklyOverview = prev.learningPlan.weeklyOverview.map((d, idx) =>
          idx === todayIdx
            ? { ...d, completedMinutes: Math.max(0, d.completedMinutes + deltaMinutes) }
            : d
        );
        return {
          ...prev,
          learningPlan: {
            ...prev.learningPlan,
            dailyMission,
            weeklyOverview,
          },
        };
      });
    },
    [updateWorkspace]
  );

  const addDailyTask = useCallback(
    (task: Omit<DailyMissionTask, 'id' | 'completed'>) => {
      updateWorkspace((prev) => {
        if (!prev.learningPlan) return prev;
        const nextTask: DailyMissionTask = {
          ...task,
          id: `dm-${Date.now()}`,
          completed: false,
        };
        return {
          ...prev,
          learningPlan: {
            ...prev.learningPlan,
            dailyMission: [...prev.learningPlan.dailyMission, nextTask],
          },
        };
      });
      notify('Added to Today’s Mission', task.title);
    },
    [notify, updateWorkspace]
  );

  const generateProjects = useCallback(async () => {
    if (!workspace || !selectedCareer) return;
    setLoadingFlags((f) => ({ ...f, projects: true }));
    try {
      const missing =
        workspace.learningPlan?.skillGaps
          .filter((g) => g.status !== 'possessed')
          .map((g) => g.skill) ?? selectedCareer.missingSkills;
      const result = await apiClient.generateProjects(workspace.profile, selectedCareer, missing);
      updateWorkspace((prev) => ({
        ...prev,
        projects: result.projects,
        projectsProvider: result.aiProvider,
      }));
      notify('Project Studio Updated', 'Generated tailored beginner-to-advanced project blueprints.');
    } catch (err) {
      notify('Project generation failed', (err as Error).message, 'error');
    } finally {
      setLoadingFlags((f) => ({ ...f, projects: false }));
    }
  }, [notify, selectedCareer, updateWorkspace, workspace]);

  const updateProjectStatus = useCallback(
    (projectId: string, portfolioStatus: PortfolioStatus, savedToRoadmap?: boolean) => {
      updateWorkspace((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                portfolioStatus,
                savedToRoadmap: savedToRoadmap ?? portfolioStatus !== 'suggested',
              }
            : p
        ),
      }));
      notify('Portfolio Updated', `Project status set to ${portfolioStatus.replace('_', ' ')}.`);
    },
    [notify, updateWorkspace]
  );

  const toggleOpportunityBookmark = useCallback(
    (opportunityId: string) => {
      updateWorkspace((prev) => {
        const exists = prev.bookmarkedOpportunityIds.includes(opportunityId);
        const bookmarkedOpportunityIds = exists
          ? prev.bookmarkedOpportunityIds.filter((id) => id !== opportunityId)
          : [...prev.bookmarkedOpportunityIds, opportunityId];
        return { ...prev, bookmarkedOpportunityIds };
      });
    },
    [updateWorkspace]
  );

  const setChatHistory = useCallback(
    (updater: (prev: ChatMessage[]) => ChatMessage[]) => {
      updateWorkspace((prev) => ({
        ...prev,
        chatHistory: updater(prev.chatHistory),
      }));
    },
    [updateWorkspace]
  );

  const confirmProposedAction = useCallback(
    (messageId: string) => {
      if (!workspace) return;
      const msg = workspace.chatHistory.find((m) => m.id === messageId);
      const action = msg?.proposedAction;
      if (!action || action.status !== 'pending') return;

      updateWorkspace((prev) => {
        let next = { ...prev };
        if (action.type === 'add_daily_task' && prev.learningPlan) {
          const p = action.payload;
          const newTask: DailyMissionTask = {
            id: `dm-agent-${Date.now()}`,
            title: String(p.title || action.label),
            durationMinutes: Number(p.durationMinutes) || 35,
            category: (['Learn', 'Practice', 'Build', 'Review'].includes(String(p.category))
              ? p.category
              : 'Build') as DailyMissionTask['category'],
            description: String(p.description || action.summary),
            completed: false,
          };
          next = {
            ...next,
            learningPlan: {
              ...prev.learningPlan,
              dailyMission: [...prev.learningPlan.dailyMission, newTask],
            },
          };
        } else if (action.type === 'add_milestone' && prev.roadmap) {
          const p = action.payload;
          const newMs: RoadmapMilestone = {
            id: `ms-agent-${Date.now()}`,
            horizon: (p.horizon as RoadmapMilestone['horizon']) || '30-day',
            phase: (p.phase as RoadmapMilestone['phase']) || 'Skill Acquisition',
            title: String(p.title || action.label),
            description: String(p.description || action.summary),
            priority: (p.priority as RoadmapMilestone['priority']) || 'High',
            estimatedTime: String(p.estimatedTime || '10 days'),
            status: 'not_started',
            resources: Array.isArray(p.resources) ? p.resources.map(String) : ['Official Docs'],
            deliverable: String(p.deliverable || 'Verified milestone artifact'),
            isCustom: true,
          };
          next = {
            ...next,
            roadmap: {
              ...prev.roadmap,
              milestones: [...prev.roadmap.milestones, newMs],
            },
          };
        } else if (action.type === 'save_project') {
          const projectId = String(action.payload.projectId || '');
          next = {
            ...next,
            projects: prev.projects.map((proj) =>
              proj.id === projectId
                ? { ...proj, savedToRoadmap: true, portfolioStatus: 'saved' }
                : proj
            ),
          };
        }

        next.chatHistory = prev.chatHistory.map((m) =>
          m.id === messageId && m.proposedAction
            ? { ...m, proposedAction: { ...m.proposedAction, status: 'confirmed' } }
            : m
        );
        return next;
      });
      notify('Action Applied', action.label);
    },
    [notify, updateWorkspace, workspace]
  );

  const dismissProposedAction = useCallback(
    (messageId: string) => {
      updateWorkspace((prev) => ({
        ...prev,
        chatHistory: prev.chatHistory.map((m) =>
          m.id === messageId && m.proposedAction
            ? { ...m, proposedAction: { ...m.proposedAction, status: 'dismissed' } }
            : m
        ),
      }));
    },
    [updateWorkspace]
  );

  const updatePreferences = useCallback(
    (partial: Partial<UserPreferences>) => {
      updateWorkspace((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...partial },
      }));
      notify('Preferences Saved');
    },
    [notify, updateWorkspace]
  );

  return (
    <NextPathContext.Provider
      value={{
        page,
        navigate,
        workspace,
        selectedCareer,
        health,
        isInitializing,
        loadingFlags,
        toasts,
        notify,
        dismissToast,
        loadDemoStudent,
        resetWorkspace,
        completeOnboarding,
        updateProfile,
        generateCareerRecommendations,
        selectCareer,
        generateRoadmap,
        updateMilestoneStatus,
        editMilestone,
        addMilestone,
        deleteMilestone,
        generateLearningPlan,
        toggleDailyTask,
        addDailyTask,
        generateProjects,
        updateProjectStatus,
        toggleOpportunityBookmark,
        setChatHistory,
        confirmProposedAction,
        dismissProposedAction,
        updatePreferences,
      }}
    >
      {children}
    </NextPathContext.Provider>
  );
};

export function useNextPath(): NextPathContextValue {
  const ctx = useContext(NextPathContext);
  if (!ctx) throw new Error('useNextPath must be used inside NextPathProvider');
  return ctx;
}
