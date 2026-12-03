export type AIProviderType = 'gemini' | 'demo';

export type LearningStyle =
  | 'Hands-on Projects'
  | 'Visual & Interactive'
  | 'Structured Courses & Reading'
  | 'Mixed / Balanced';

export type IndianEducationLevel =
  | 'School Education'
  | 'Intermediate Education'
  | 'Diploma Education'
  | "Undergraduate / Bachelor's Degree"
  | "Postgraduate / Master's Degree"
  | 'Integrated Degree Programme'
  | 'PhD / Doctoral Studies'
  | 'Other Professional Qualification';

export type GradingFormat =
  | 'Percentage'
  | 'CGPA (10-point scale)'
  | 'GPA'
  | 'Not specified';

export interface StudentProfile {
  name: string;
  country: string;
  educationLevel: IndianEducationLevel | string;
  academicYear: string;
  degreeOrStream: string;
  preferredNextStream?: string;
  branchOrStream: string;
  boardOrUniversity: string;
  diplomaDurationYears?: number;
  expectedGraduationYear: string;
  gradingFormat: GradingFormat;
  academicScore: string;
  favoriteSubjects: string[];
  interests: string[];
  currentSkills: string[];
  strengths: string[];
  careerAmbitions: string;
  learningStyle: LearningStyle;
  dailyHours: number;
  shortTermGoal: string;
  longTermGoal: string;
  updatedAt: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  tagline: string;
  indicativeFitScore: number;
  whyItMatches: string;
  requiredSkills: string[];
  recommendedQualifications: string[];
  difficultyLevel: 'Beginner-Friendly' | 'Moderate' | 'Challenging' | 'Intensive';
  careerProgression: string[];
  industryOpportunities: string[];
  missingSkills: string[];
  suggestedFirstSteps: string[];
}

export type RoadmapHorizon = '30-day' | '90-day' | '6-month' | 'long-term';
export type RoadmapPhase =
  | 'Starting Point'
  | 'Skill Acquisition'
  | 'Project Building'
  | 'Portfolio & Internships'
  | 'Career Readiness';
export type MilestoneStatus = 'not_started' | 'in_progress' | 'completed';
export type MilestonePriority = 'High' | 'Medium' | 'Low';

export interface RoadmapMilestone {
  id: string;
  horizon: RoadmapHorizon;
  phase: RoadmapPhase;
  title: string;
  description: string;
  priority: MilestonePriority;
  estimatedTime: string;
  status: MilestoneStatus;
  resources: string[];
  deliverable: string;
  isCustom?: boolean;
}

export interface CareerRoadmap {
  careerId: string;
  careerTitle: string;
  startingPointSummary: string;
  currentSkillAssessment: string;
  generatedAt: string;
  aiProvider: AIProviderType;
  milestones: RoadmapMilestone[];
}

export interface SkillGapItem {
  skill: string;
  status: 'possessed' | 'needs_improvement' | 'missing';
  importance: 'Core' | 'Recommended' | 'Bonus';
  currentLevel: number;
  targetLevel: number;
  rationale: string;
}

export interface LearningSequenceStep {
  step: number;
  title: string;
  focus: string;
  suggestedResourceTypes: string[];
  practicalAssignment: string;
  milestoneOutcome: string;
  estimatedWeeks: number;
}

export interface DailyMissionTask {
  id: string;
  durationMinutes: number;
  title: string;
  category: 'Learn' | 'Practice' | 'Build' | 'Review';
  description: string;
  completed: boolean;
  completedAt?: string;
}

export interface LearningPlan {
  careerTitle: string;
  skillGaps: SkillGapItem[];
  learningSequence: LearningSequenceStep[];
  dailyMission: DailyMissionTask[];
  weeklyOverview: { day: string; plannedMinutes: number; completedMinutes: number }[];
  aiProvider: AIProviderType;
  generatedAt: string;
}

export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type PortfolioStatus = 'suggested' | 'saved' | 'in_progress' | 'completed';

export interface ProjectBlueprint {
  id: string;
  name: string;
  problemStatement: string;
  whyItMatters: string;
  difficulty: ProjectDifficulty;
  technologies: string[];
  implementationSteps: string[];
  expectedOutcome: string;
  skillsDemonstrated: string[];
  portfolioPresentationTips: string[];
  estimatedHours: number;
  savedToRoadmap: boolean;
  portfolioStatus: PortfolioStatus;
}

export type OpportunityCategory =
  | 'Hackathon'
  | 'Buildathon'
  | 'Internship'
  | 'Scholarship'
  | 'Coding Competition'
  | 'Workshop'
  | 'Fellowship'
  | 'Developer Event';

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  eligibility: string;
  deadlineLabel: string;
  relevantSkills: string[];
  description: string;
  locationOrFormat: string;
  sourceType: 'curated-sample' | 'verified-live';
  verifiedLive: boolean;
  relevanceScore?: number;
  matchReasons?: string[];
}

export interface ProposedAgentAction {
  id: string;
  type: 'add_milestone' | 'save_project' | 'add_daily_task';
  label: string;
  summary: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'confirmed' | 'dismissed';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  aiProvider?: AIProviderType;
  proposedAction?: ProposedAgentAction;
}

export interface UserPreferences {
  reducedMotion: boolean;
  weeklyTargetHours: number;
  emailDigestEnabled: boolean;
}

export interface StudentWorkspace {
  sessionId: string;
  isDemo: boolean;
  hasCompletedOnboarding: boolean;
  profile: StudentProfile;
  careerRecommendations: CareerRecommendation[];
  recommendationsProvider: AIProviderType | null;
  selectedCareerId: string | null;
  roadmap: CareerRoadmap | null;
  learningPlan: LearningPlan | null;
  projects: ProjectBlueprint[];
  projectsProvider: AIProviderType | null;
  bookmarkedOpportunityIds: string[];
  chatHistory: ChatMessage[];
  preferences: UserPreferences;
  lastSavedAt: string;
}

export interface HealthStatus {
  status: 'ok';
  aiMode: AIProviderType;
  geminiConfigured: boolean;
  persistenceMode: 'firestore' | 'local';
  timestamp: string;
}
