import type {
  CareerRecommendation,
  CareerRoadmap,
  LearningPlan,
  ProjectBlueprint,
  ProposedAgentAction,
  RoadmapMilestone,
  StudentProfile,
  StudentWorkspace,
} from '../../types/domain.js';
import { DemoAIProvider } from './demoProvider.js';
import type {
  AgentChatResult,
  CareerAIService,
  CareerDiscoveryResult,
  ProjectsGenerationResult,
} from './types.js';

interface GeminiPart {
  text?: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
}

function extractJson<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

const INDIAN_SYSTEM_CONTEXT = `You are built for Indian students under the Indian education system (School Classes 8–12 under CBSE/ICSE/State Boards, Intermediate 1st/2nd Year MPC/BiPC/MEC/CEC/HEC, Diploma 2–4 year polytechnic tracks, Undergraduate B.Tech/B.E./B.Sc./B.Com/B.A./BBA/BCA/B.Pharm/MBBS/B.Des, Postgraduate M.Tech/M.E./M.Sc./M.Com/M.A./MBA/MCA/M.Pharm, Integrated programmes, and PhD).
- Use authentic Indian terminology (1st Year, 2nd Year, Final Year, CGPA 10-point scale, Percentage, campus placements, off-campus internships). NEVER use American terms like Freshman, Sophomore, Junior, Senior, SAT, ACT, or AP unless the student specifically asks.
- Recommend Indian entrance exams (JEE, EAMCET/EAPCET, NEET, CUET, GATE, CAT, NIMCET, ECET) ONLY when directly relevant to the student's current pathway and goal.
- Respect the student's selected grading format without converting CGPA to Percentage using any universal formula.
- Never invent external URLs.`;

export class GeminiAIProvider implements CareerAIService {
  public readonly providerType = 'gemini' as const;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly fallback = new DemoAIProvider();

  constructor(apiKey: string, model = 'gemini-2.5-flash') {
    this.apiKey = apiKey;
    this.model = model;
  }

  private async callStructuredJson<T>(systemPrompt: string, userPrompt: string): Promise<T> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.5,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    const data = (await res.json()) as GeminiResponse;
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini API');
    return extractJson<T>(text);
  }

  public async generateCareers(profile: StudentProfile): Promise<CareerDiscoveryResult> {
    try {
      const systemPrompt = `${INDIAN_SYSTEM_CONTEXT}
You are NEXTPATH's Career Discovery Engine. Analyze the student's actual profile and return STRICT JSON matching this shape:
{
  "recommendations": [
    {
      "id": "kebab-case-slug",
      "title": "Career Title",
      "tagline": "Concise 1-sentence value proposition",
      "indicativeFitScore": 85,
      "whyItMatches": "Specific explanation referencing the student's subjects, skills, interests, and goals",
      "requiredSkills": ["Skill 1", "Skill 2", ...],
      "recommendedQualifications": ["Qualification 1", ...],
      "difficultyLevel": "Beginner-Friendly" | "Moderate" | "Challenging" | "Intensive",
      "careerProgression": ["Entry", "Mid", "Senior", "Lead"],
      "industryOpportunities": ["Sector 1", "Sector 2", ...],
      "missingSkills": ["Gap 1", ...],
      "suggestedFirstSteps": ["Step 1", "Step 2", "Step 3"]
    }
  ]
}
Provide exactly 3 personalized career recommendations. Keep indicativeFitScore realistic (60-96). Do NOT invent external URLs.`;

      const payload = await this.callStructuredJson<{ recommendations: CareerRecommendation[] }>(
        systemPrompt,
        `Student Profile:\n${JSON.stringify(profile, null, 2)}`
      );

      if (!Array.isArray(payload.recommendations) || payload.recommendations.length === 0) {
        throw new Error('Malformed career recommendations payload');
      }

      const validated = payload.recommendations.slice(0, 3).map((rec, i) => ({
        id: rec.id || `career-gemini-${i + 1}`,
        title: String(rec.title || 'Career Path'),
        tagline: String(rec.tagline || ''),
        indicativeFitScore: Math.min(96, Math.max(55, Number(rec.indicativeFitScore) || 80)),
        whyItMatches: String(rec.whyItMatches || ''),
        requiredSkills: Array.isArray(rec.requiredSkills) ? rec.requiredSkills.map(String) : [],
        recommendedQualifications: Array.isArray(rec.recommendedQualifications)
          ? rec.recommendedQualifications.map(String)
          : [],
        difficultyLevel: (['Beginner-Friendly', 'Moderate', 'Challenging', 'Intensive'].includes(
          rec.difficultyLevel
        )
          ? rec.difficultyLevel
          : 'Moderate') as CareerRecommendation['difficultyLevel'],
        careerProgression: Array.isArray(rec.careerProgression) ? rec.careerProgression.map(String) : [],
        industryOpportunities: Array.isArray(rec.industryOpportunities)
          ? rec.industryOpportunities.map(String)
          : [],
        missingSkills: Array.isArray(rec.missingSkills) ? rec.missingSkills.map(String) : [],
        suggestedFirstSteps: Array.isArray(rec.suggestedFirstSteps)
          ? rec.suggestedFirstSteps.map(String)
          : [],
      }));

      return { recommendations: validated, aiProvider: 'gemini' };
    } catch (err) {
      console.warn('[GeminiAIProvider] generateCareers fallback to DemoAIProvider:', err);
      return this.fallback.generateCareers(profile);
    }
  }

  public async generateRoadmap(
    profile: StudentProfile,
    career: CareerRecommendation
  ): Promise<CareerRoadmap> {
    try {
      const systemPrompt = `${INDIAN_SYSTEM_CONTEXT}
You are NEXTPATH's Career Roadmap Architect. Tailor milestones to the student's exact Indian academic stage (e.g., Class 10 board/stream choice vs. Intermediate vs. Diploma vs. B.Tech/BCA/MBA internship & placement readiness). Return STRICT JSON matching:
{
  "startingPointSummary": "1-2 sentences grounded in student's background",
  "currentSkillAssessment": "1-2 sentences evaluating current skills vs target role",
  "milestones": [
    {
      "id": "ms-1",
      "horizon": "30-day" | "90-day" | "6-month" | "long-term",
      "phase": "Starting Point" | "Skill Acquisition" | "Project Building" | "Portfolio & Internships" | "Career Readiness",
      "title": "Actionable Milestone Title",
      "description": "Concrete explanation tailored to the student",
      "priority": "High" | "Medium" | "Low",
      "estimatedTime": "e.g. 2 weeks",
      "status": "not_started" | "in_progress",
      "resources": ["Topic or Official Documentation Name (NO URLs)"],
      "deliverable": "Concrete artifact or outcome"
    }
  ]
}
Include 7-8 milestones distributed across all 4 horizons ("30-day", "90-day", "6-month", "long-term"). Never fabricate URLs.`;

      const payload = await this.callStructuredJson<{
        startingPointSummary: string;
        currentSkillAssessment: string;
        milestones: RoadmapMilestone[];
      }>(
        systemPrompt,
        `Student Profile:\n${JSON.stringify(profile)}\n\nSelected Career:\n${JSON.stringify(career)}`
      );

      if (!Array.isArray(payload.milestones) || payload.milestones.length === 0) {
        throw new Error('Malformed roadmap payload');
      }

      const validHorizons = new Set(['30-day', '90-day', '6-month', 'long-term']);
      const validPhases = new Set([
        'Starting Point',
        'Skill Acquisition',
        'Project Building',
        'Portfolio & Internships',
        'Career Readiness',
      ]);

      const milestones: RoadmapMilestone[] = payload.milestones.map((m, i) => ({
        id: m.id || `ms-gem-${Date.now()}-${i}`,
        horizon: (validHorizons.has(m.horizon) ? m.horizon : '30-day') as RoadmapMilestone['horizon'],
        phase: (validPhases.has(m.phase) ? m.phase : 'Skill Acquisition') as RoadmapMilestone['phase'],
        title: String(m.title || `Milestone ${i + 1}`),
        description: String(m.description || ''),
        priority: (['High', 'Medium', 'Low'].includes(m.priority)
          ? m.priority
          : 'Medium') as RoadmapMilestone['priority'],
        estimatedTime: String(m.estimatedTime || '2 weeks'),
        status: m.status === 'in_progress' ? 'in_progress' : 'not_started',
        resources: Array.isArray(m.resources) ? m.resources.map(String) : [],
        deliverable: String(m.deliverable || 'Verified milestone artifact'),
      }));

      return {
        careerId: career.id,
        careerTitle: career.title,
        startingPointSummary: String(payload.startingPointSummary || ''),
        currentSkillAssessment: String(payload.currentSkillAssessment || ''),
        generatedAt: new Date().toISOString(),
        aiProvider: 'gemini',
        milestones,
      };
    } catch (err) {
      console.warn('[GeminiAIProvider] generateRoadmap fallback to DemoAIProvider:', err);
      return this.fallback.generateRoadmap(profile, career);
    }
  }

  public async generateLearningPlan(
    profile: StudentProfile,
    career: CareerRecommendation
  ): Promise<LearningPlan> {
    try {
      const systemPrompt = `${INDIAN_SYSTEM_CONTEXT}
You are NEXTPATH's Learn & Upskill Strategist. Return STRICT JSON matching:
{
  "skillGaps": [
    {
      "skill": "Skill Name",
      "status": "possessed" | "needs_improvement" | "missing",
      "importance": "Core" | "Recommended" | "Bonus",
      "currentLevel": 0-100,
      "targetLevel": 0-100,
      "rationale": "Concise rationale"
    }
  ],
  "learningSequence": [
    {
      "step": 1,
      "title": "Module Title",
      "focus": "Focus summary",
      "suggestedResourceTypes": ["Official Docs / Book / Practice Pattern (NO URLs)"],
      "practicalAssignment": "Concrete mini-assignment",
      "milestoneOutcome": "Measurable outcome",
      "estimatedWeeks": 2
    }
  ],
  "dailyMission": [
    {
      "id": "dm-1",
      "durationMinutes": 30,
      "title": "Task Title",
      "category": "Learn" | "Practice" | "Build" | "Review",
      "description": "Concrete today activity"
    }
  ]
}
Scale dailyMission total minutes roughly to the student's dailyHours (${profile.dailyHours} hrs). Never invent URLs.`;

      const payload = await this.callStructuredJson<{
        skillGaps: LearningPlan['skillGaps'];
        learningSequence: LearningPlan['learningSequence'];
        dailyMission: Array<{
          id?: string;
          durationMinutes: number;
          title: string;
          category: 'Learn' | 'Practice' | 'Build' | 'Review';
          description: string;
        }>;
      }>(
        systemPrompt,
        `Student Profile:\n${JSON.stringify(profile)}\n\nSelected Career:\n${JSON.stringify(career)}`
      );

      if (!Array.isArray(payload.skillGaps) || !Array.isArray(payload.dailyMission)) {
        throw new Error('Malformed learningPlan payload');
      }

      const dailyTarget = Math.max(45, Math.round((profile.dailyHours || 2) * 60));

      return {
        careerTitle: career.title,
        skillGaps: payload.skillGaps.map((g) => ({
          skill: String(g.skill),
          status: (['possessed', 'needs_improvement', 'missing'].includes(g.status)
            ? g.status
            : 'missing') as LearningPlan['skillGaps'][number]['status'],
          importance: (['Core', 'Recommended', 'Bonus'].includes(g.importance)
            ? g.importance
            : 'Recommended') as LearningPlan['skillGaps'][number]['importance'],
          currentLevel: Math.min(100, Math.max(0, Number(g.currentLevel) || 20)),
          targetLevel: Math.min(100, Math.max(20, Number(g.targetLevel) || 80)),
          rationale: String(g.rationale || ''),
        })),
        learningSequence: (payload.learningSequence || []).map((s, idx) => ({
          step: Number(s.step) || idx + 1,
          title: String(s.title),
          focus: String(s.focus),
          suggestedResourceTypes: Array.isArray(s.suggestedResourceTypes)
            ? s.suggestedResourceTypes.map(String)
            : [],
          practicalAssignment: String(s.practicalAssignment || ''),
          milestoneOutcome: String(s.milestoneOutcome || ''),
          estimatedWeeks: Math.max(1, Number(s.estimatedWeeks) || 2),
        })),
        dailyMission: payload.dailyMission.map((d, idx) => ({
          id: d.id || `dm-gem-${Date.now()}-${idx}`,
          durationMinutes: Math.max(10, Number(d.durationMinutes) || 30),
          title: String(d.title),
          category: (['Learn', 'Practice', 'Build', 'Review'].includes(d.category)
            ? d.category
            : 'Learn') as LearningPlan['dailyMission'][number]['category'],
          description: String(d.description || ''),
          completed: false,
        })),
        weeklyOverview: [
          { day: 'Mon', plannedMinutes: dailyTarget, completedMinutes: 0 },
          { day: 'Tue', plannedMinutes: dailyTarget, completedMinutes: 0 },
          { day: 'Wed', plannedMinutes: dailyTarget, completedMinutes: 0 },
          { day: 'Thu', plannedMinutes: dailyTarget, completedMinutes: 0 },
          { day: 'Fri', plannedMinutes: dailyTarget, completedMinutes: 0 },
          { day: 'Sat', plannedMinutes: Math.round(dailyTarget * 1.15), completedMinutes: 0 },
          { day: 'Sun', plannedMinutes: Math.round(dailyTarget * 0.75), completedMinutes: 0 },
        ],
        aiProvider: 'gemini',
        generatedAt: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[GeminiAIProvider] generateLearningPlan fallback to DemoAIProvider:', err);
      return this.fallback.generateLearningPlan(profile, career);
    }
  }

  public async generateProjects(
    profile: StudentProfile,
    career: CareerRecommendation,
    missingSkills: string[]
  ): Promise<ProjectsGenerationResult> {
    try {
      const systemPrompt = `${INDIAN_SYSTEM_CONTEXT}
You are NEXTPATH's Project Studio Architect. Return STRICT JSON matching:
{
  "projects": [
    {
      "id": "proj-1",
      "name": "Distinctive Project Name",
      "problemStatement": "Real problem statement",
      "whyItMatters": "Why recruiters / industry care",
      "difficulty": "Beginner" | "Intermediate" | "Advanced",
      "technologies": ["Tech 1", ...],
      "implementationSteps": ["Step 1", "Step 2", "Step 3"],
      "expectedOutcome": "Concrete outcome",
      "skillsDemonstrated": ["Skill 1", ...],
      "portfolioPresentationTips": ["Tip 1", ...],
      "estimatedHours": 20
    }
  ]
}
Include 4 projects covering Beginner, Intermediate, and Advanced levels tailored to the student's career and missing skills.`;

      const payload = await this.callStructuredJson<{ projects: ProjectBlueprint[] }>(
        systemPrompt,
        `Profile: ${JSON.stringify(profile)}\nCareer: ${JSON.stringify(career)}\nMissing Skills: ${JSON.stringify(missingSkills)}`
      );

      if (!Array.isArray(payload.projects) || payload.projects.length === 0) {
        throw new Error('Malformed projects payload');
      }

      const projects: ProjectBlueprint[] = payload.projects.map((p, idx) => ({
        id: p.id || `proj-gem-${Date.now()}-${idx}`,
        name: String(p.name),
        problemStatement: String(p.problemStatement || ''),
        whyItMatters: String(p.whyItMatters || ''),
        difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(p.difficulty)
          ? p.difficulty
          : 'Intermediate') as ProjectBlueprint['difficulty'],
        technologies: Array.isArray(p.technologies) ? p.technologies.map(String) : [],
        implementationSteps: Array.isArray(p.implementationSteps)
          ? p.implementationSteps.map(String)
          : [],
        expectedOutcome: String(p.expectedOutcome || ''),
        skillsDemonstrated: Array.isArray(p.skillsDemonstrated)
          ? p.skillsDemonstrated.map(String)
          : [],
        portfolioPresentationTips: Array.isArray(p.portfolioPresentationTips)
          ? p.portfolioPresentationTips.map(String)
          : [],
        estimatedHours: Math.max(6, Number(p.estimatedHours) || 18),
        savedToRoadmap: false,
        portfolioStatus: 'suggested',
      }));

      return { projects, aiProvider: 'gemini' };
    } catch (err) {
      console.warn('[GeminiAIProvider] generateProjects fallback to DemoAIProvider:', err);
      return this.fallback.generateProjects(profile, career, missingSkills);
    }
  }

  public async streamChat(
    workspace: StudentWorkspace,
    userMessage: string,
    onChunk: (chunk: string) => void
  ): Promise<AgentChatResult> {
    try {
      const selectedCareer = workspace.careerRecommendations.find(
        (c) => c.id === workspace.selectedCareerId
      );
      const compactContext = {
        profile: workspace.profile,
        selectedCareer: selectedCareer?.title ?? null,
        roadmapMilestones: (workspace.roadmap?.milestones ?? []).map((m) => ({
          title: m.title,
          horizon: m.horizon,
          status: m.status,
          priority: m.priority,
        })),
        missingSkills:
          workspace.learningPlan?.skillGaps
            .filter((g) => g.status !== 'possessed')
            .map((g) => `${g.skill} (${g.status})`) ?? [],
        projects: workspace.projects.map((p) => ({
          id: p.id,
          name: p.name,
          difficulty: p.difficulty,
          status: p.portfolioStatus,
        })),
      };

      const systemInstruction = `${INDIAN_SYSTEM_CONTEXT}
You are NEXTPATH AI Career Agent — an elite, empathetic, practical personal career strategist for students in India.
Always ground advice in the student's actual workspace context below. Be concise, structured (markdown bullets/bolding), encouraging, and honest.
Never invent URLs. Never claim you already modified the roadmap or saved a task — if the user asks to add a milestone or task, propose it clearly and include a single optional JSON tag at the very end in this exact format ONLY when proposing a concrete action:
<PROPOSED_ACTION>{"type":"add_daily_task","label":"...","summary":"...","payload":{"title":"...","durationMinutes":40,"category":"Build","description":"..."}}</PROPOSED_ACTION>
Valid types: "add_daily_task", "add_milestone", "save_project".

Student Workspace Context:
${JSON.stringify(compactContext)}`;

      const recentHistory = workspace.chatHistory.slice(-8).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(this.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [...recentHistory, { role: 'user', parts: [{ text: userMessage }] }],
          generationConfig: { temperature: 0.65 },
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Gemini stream HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullRaw = '';
      let emittedLength = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr) as GeminiResponse;
            const piece = parsed.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            if (piece) {
              fullRaw += piece;
              // Do not stream out raw <PROPOSED_ACTION> tag if it starts appearing
              const tagIdx = fullRaw.indexOf('<PROPOSED_ACTION>');
              const safeEnd = tagIdx === -1 ? fullRaw.length : tagIdx;
              if (safeEnd > emittedLength) {
                onChunk(fullRaw.slice(emittedLength, safeEnd));
                emittedLength = safeEnd;
              }
            }
          } catch {
            // Ignore partial SSE chunk parse
          }
        }
      }

      let cleanContent = fullRaw;
      let proposedAction: ProposedAgentAction | undefined;
      const match = fullRaw.match(/<PROPOSED_ACTION>([\s\S]*?)<\/PROPOSED_ACTION>/);
      if (match) {
        cleanContent = fullRaw.replace(/<PROPOSED_ACTION>[\s\S]*?<\/PROPOSED_ACTION>/, '').trim();
        try {
          const parsedAction = JSON.parse(match[1]) as {
            type: ProposedAgentAction['type'];
            label: string;
            summary: string;
            payload: Record<string, unknown>;
          };
          if (parsedAction.type && parsedAction.label) {
            proposedAction = {
              id: `act-gem-${Date.now()}`,
              type: parsedAction.type,
              label: parsedAction.label,
              summary: parsedAction.summary || parsedAction.label,
              payload: parsedAction.payload || {},
              status: 'pending',
            };
          }
        } catch {
          // Ignore malformed proposed action
        }
      }

      if (!cleanContent.trim()) {
        throw new Error('Empty streamed response from Gemini');
      }

      return {
        content: cleanContent,
        aiProvider: 'gemini',
        proposedAction,
      };
    } catch (err) {
      console.warn('[GeminiAIProvider] streamChat fallback to DemoAIProvider:', err);
      return this.fallback.streamChat(workspace, userMessage, onChunk);
    }
  }
}
