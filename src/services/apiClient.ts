import type {
  AIProviderType,
  CareerRecommendation,
  CareerRoadmap,
  HealthStatus,
  LearningPlan,
  OpportunityItem,
  ProjectBlueprint,
  ProposedAgentAction,
  StudentProfile,
  StudentWorkspace,
} from '../types/domain';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error((errBody as { error?: string }).error || `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export const apiClient = {
  getHealth: () => requestJson<HealthStatus>('/api/health'),

  getSession: (sessionId: string) =>
    requestJson<StudentWorkspace>(`/api/session/${encodeURIComponent(sessionId)}`),

  saveSession: (workspace: StudentWorkspace) =>
    requestJson<StudentWorkspace>(`/api/session/${encodeURIComponent(workspace.sessionId)}`, {
      method: 'PUT',
      body: JSON.stringify(workspace),
    }),

  deleteSession: (sessionId: string) =>
    requestJson<{ ok: boolean }>(`/api/session/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    }),

  loadDemoStudent: (sessionId: string) =>
    requestJson<StudentWorkspace>('/api/demo/load', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    }),

  generateCareers: (profile: StudentProfile) =>
    requestJson<{ recommendations: CareerRecommendation[]; aiProvider: AIProviderType }>(
      '/api/ai/careers',
      {
        method: 'POST',
        body: JSON.stringify({ profile }),
      }
    ),

  generateRoadmap: (profile: StudentProfile, career: CareerRecommendation) =>
    requestJson<CareerRoadmap>('/api/ai/roadmap', {
      method: 'POST',
      body: JSON.stringify({ profile, career }),
    }),

  generateLearningPlan: (profile: StudentProfile, career: CareerRecommendation) =>
    requestJson<LearningPlan>('/api/ai/learning-plan', {
      method: 'POST',
      body: JSON.stringify({ profile, career }),
    }),

  generateProjects: (
    profile: StudentProfile,
    career: CareerRecommendation,
    missingSkills: string[]
  ) =>
    requestJson<{ projects: ProjectBlueprint[]; aiProvider: AIProviderType }>('/api/ai/projects', {
      method: 'POST',
      body: JSON.stringify({ profile, career, missingSkills }),
    }),

  getOpportunities: (profile: StudentProfile | null, selectedCareerTitle: string | null) =>
    requestJson<{ opportunities: OpportunityItem[]; dataNotice: string }>('/api/opportunities', {
      method: 'POST',
      body: JSON.stringify({ profile, selectedCareerTitle }),
    }),

  async streamAgentChat(
    workspace: StudentWorkspace,
    message: string,
    onChunk: (text: string) => void
  ): Promise<{ content: string; aiProvider: AIProviderType; proposedAction?: ProposedAgentAction }> {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workspace, message }),
    });

    if (!res.ok || !res.body) {
      throw new Error(`Chat stream failed (${res.status})`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalResult: {
      content: string;
      aiProvider: AIProviderType;
      proposedAction?: ProposedAgentAction;
    } | null = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';

      for (const block of events) {
        const lines = block.split('\n');
        let eventName = 'message';
        let dataLine = '';
        for (const line of lines) {
          if (line.startsWith('event:')) eventName = line.slice(6).trim();
          if (line.startsWith('data:')) dataLine = line.slice(5).trim();
        }
        if (!dataLine) continue;
        const parsed = JSON.parse(dataLine) as Record<string, unknown>;
        if (eventName === 'chunk' && typeof parsed.text === 'string') {
          onChunk(parsed.text);
        } else if (eventName === 'done') {
          finalResult = parsed as unknown as {
            content: string;
            aiProvider: AIProviderType;
            proposedAction?: ProposedAgentAction;
          };
        } else if (eventName === 'error') {
          throw new Error(String(parsed.message || 'AI Agent error'));
        }
      }
    }

    if (!finalResult) {
      throw new Error('Incomplete AI stream response');
    }
    return finalResult;
  },
};
