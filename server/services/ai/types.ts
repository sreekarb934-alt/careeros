import type {
  AIProviderType,
  CareerRecommendation,
  CareerRoadmap,
  LearningPlan,
  ProjectBlueprint,
  ProposedAgentAction,
  StudentProfile,
  StudentWorkspace,
} from '../../types/domain.js';

export interface CareerDiscoveryResult {
  recommendations: CareerRecommendation[];
  aiProvider: AIProviderType;
}

export interface ProjectsGenerationResult {
  projects: ProjectBlueprint[];
  aiProvider: AIProviderType;
}

export interface AgentChatResult {
  content: string;
  aiProvider: AIProviderType;
  proposedAction?: ProposedAgentAction;
}

export interface CareerAIService {
  readonly providerType: AIProviderType;
  generateCareers(profile: StudentProfile): Promise<CareerDiscoveryResult>;
  generateRoadmap(profile: StudentProfile, career: CareerRecommendation): Promise<CareerRoadmap>;
  generateLearningPlan(profile: StudentProfile, career: CareerRecommendation): Promise<LearningPlan>;
  generateProjects(
    profile: StudentProfile,
    career: CareerRecommendation,
    missingSkills: string[]
  ): Promise<ProjectsGenerationResult>;
  streamChat(
    workspace: StudentWorkspace,
    userMessage: string,
    onChunk: (chunk: string) => void
  ): Promise<AgentChatResult>;
}
