import {
  formatAcademicPerformance,
  formatIndianEducationSummary,
  normalizeStudentProfile,
} from '../../data/indianEducation.js';
import type {
  CareerRecommendation,
  CareerRoadmap,
  LearningPlan,
  ProjectBlueprint,
  ProposedAgentAction,
  RoadmapMilestone,
  SkillGapItem,
  StudentProfile,
  StudentWorkspace,
} from '../../types/domain.js';
import type {
  AgentChatResult,
  CareerAIService,
  CareerDiscoveryResult,
  ProjectsGenerationResult,
} from './types.js';

interface CareerArchetype {
  id: string;
  title: string;
  tagline: string;
  keywords: string[];
  requiredSkills: string[];
  recommendedQualifications: string[];
  difficultyLevel: CareerRecommendation['difficultyLevel'];
  careerProgression: string[];
  industryOpportunities: string[];
  firstSteps: string[];
}

const CAREER_ARCHETYPES: CareerArchetype[] = [
  {
    id: 'career-applied-ai-engineer',
    title: 'AI & Machine Learning Engineer',
    tagline: 'Engineer intelligent software products combining ML models, LLM orchestration, and reliable APIs.',
    keywords: ['ai', 'ml', 'machine learning', 'llm', 'genai', 'generative', 'nlp', 'python', 'agents', 'rag', 'deep learning', 'prompt', 'intelligence', 'mpc', 'cse', 'b.tech', 'm.tech', 'bca', 'diploma'],
    requiredSkills: ['Python', 'TypeScript / JavaScript', 'Mathematics (Linear Algebra & Probability)', 'Machine Learning & RAG', 'REST APIs (FastAPI / Node)', 'Evaluation & Testing', 'Git & Cloud Deployment'],
    recommendedQualifications: [
      'B.Tech / B.E. / M.Tech in CSE, AI & ML, Data Science, or BCA/MCA with strong portfolio',
      '2+ deployed end-to-end AI projects with GitHub code and evaluation metrics',
      'Core DSA problem-solving for Indian campus & off-campus technical rounds',
    ],
    difficultyLevel: 'Challenging',
    careerProgression: ['AI / ML Intern', 'Junior AI Engineer', 'Senior ML Systems Engineer', 'Lead AI Architect'],
    industryOpportunities: ['Indian AI & DeepTech Startups (Bengaluru / Hyderabad / Pune)', 'GCC AI Innovation Labs', 'SaaS Product Teams', 'Research Fellowships'],
    firstSteps: ['Strengthen Python scientific libraries (NumPy, Pandas).', 'Build a grounded AI assistant with structured validation.', 'Deploy a containerized API service on Google Cloud Run.'],
  },
  {
    id: 'career-fullstack-product-engineer',
    title: 'Full-Stack Software Engineer',
    tagline: 'Design and ship scalable web platforms from responsive UI to resilient backend services.',
    keywords: ['web', 'frontend', 'backend', 'fullstack', 'full-stack', 'react', 'node', 'typescript', 'javascript', 'html', 'css', 'saas', 'product', 'software', 'app', 'bca', 'mca', 'b.tech', 'diploma'],
    requiredSkills: ['HTML, CSS & JavaScript', 'TypeScript & React', 'Node.js / Express or FastAPI', 'SQL & Data Modeling', 'Data Structures & Algorithms', 'Automated Testing', 'Git & Deployment'],
    recommendedQualifications: [
      'B.Tech / B.E. / BCA / MCA / B.Sc. CS or Diploma with lateral-entry / self-built portfolio',
      'Portfolio of 2–3 deployed full-stack applications with persistence',
      'DSA readiness for Indian placement online assessments (OAs)',
    ],
    difficultyLevel: 'Moderate',
    careerProgression: ['Software Engineering Intern (SDE Intern)', 'SDE-1 / Product Engineer', 'SDE-2 / Senior Full-Stack Engineer', 'Staff Software Architect'],
    industryOpportunities: ['Indian SaaS & FinTech Companies', 'MNC Engineering Centres', 'Early-Stage Product Startups', 'EdTech & Commerce Platforms'],
    firstSteps: ['Convert an interactive web project to strict TypeScript + React.', 'Build a REST API backed by SQL/NoSQL persistence.', 'Practice 30 core DSA patterns for Indian coding assessments.'],
  },
  {
    id: 'career-data-scientist',
    title: 'Data Scientist & Decision Intelligence Analyst',
    tagline: 'Transform real-world datasets into predictive models, experiments, and clear business insights.',
    keywords: ['data', 'analytics', 'statistics', 'math', 'mathematics', 'sql', 'pandas', 'visualization', 'econometrics', 'forecasting', 'tableau', 'powerbi', 'bi', 'mec', 'b.sc', 'm.sc', 'mba'],
    requiredSkills: ['Python', 'SQL & Data Wrangling', 'Probability & Statistics', 'Experimentation (A/B Testing)', 'Scikit-learn', 'Data Visualization', 'Business Communication'],
    recommendedQualifications: [
      'B.Tech / B.Sc. Statistics or Mathematics / M.Sc. / MBA Business Analytics / MEC background',
      'Reproducible notebook & dashboard portfolio with real business framing',
    ],
    difficultyLevel: 'Moderate',
    careerProgression: ['Data Analytics Intern', 'Junior Data Scientist', 'Senior Decision Scientist', 'Head of Data Science'],
    industryOpportunities: ['Indian E-Commerce & Quick-Commerce Teams', 'FinTech Risk & Credit Analytics', 'Consulting & GCC Analytics Hubs', 'Healthcare Informatics'],
    firstSteps: ['Analyze an Indian public dataset end to end with clear hypotheses.', 'Master SQL window functions, joins, and query profiling.', 'Present an interactive dashboard with actionable takeaways.'],
  },
  {
    id: 'career-medicine-healthcare',
    title: 'Clinical Medicine, Allied Health & Life Sciences Specialist',
    tagline: 'Build a high-impact healthcare career spanning clinical practice, diagnostics, or medical research.',
    keywords: ['bipc', 'biology', 'mbbs', 'neet', 'medicine', 'medical', 'b.pharm', 'm.pharm', 'pharmacy', 'pharma', 'clinical', 'doctor', 'health', 'healthcare', 'anatomy', 'zoology', 'botany'],
    requiredSkills: ['Biology & Physiology Foundations', 'Chemistry & Pharmacology', 'Clinical Reasoning', 'Scientific Research & Data Literacy', 'Patient Communication & Ethics', 'Laboratory Discipline'],
    recommendedQualifications: [
      'BiPC in Class 11–12 / Intermediate followed by NEET (for MBBS/BDS/AYUSH) or state/CUET pathways for B.Pharm / B.Sc. Allied Health',
      'Strong NCERT Biology & Chemistry conceptual mastery',
    ],
    difficultyLevel: 'Intensive',
    careerProgression: ['BiPC / Pre-Med Aspirant', 'MBBS / B.Pharm / Allied Health Student', 'Resident / Clinical Specialist', 'Senior Physician / Pharma Research Lead'],
    industryOpportunities: ['Hospitals & Clinical Centres across India', 'Pharmaceutical R&D (Hyderabad / Bengaluru / Ahmedabad)', 'Biotech & Clinical Trials', 'Public Health Institutions'],
    firstSteps: ['Strengthen NCERT Biology & Organic/Inorganic Chemistry fundamentals.', 'Evaluate MBBS (NEET) alongside high-growth parallel options like B.Pharm, Biotech, and Allied Health.', 'Build structured weekly mock-test & revision cycles.'],
  },
  {
    id: 'career-biotech-bioinformatics',
    title: 'Computational Biology & Bio-Informatics Engineer',
    tagline: 'Apply algorithms, statistics, and AI to genomics, drug discovery, and healthcare datasets.',
    keywords: ['bio', 'biology', 'biotech', 'biotechnology', 'biomedical', 'genomics', 'bioinformatics', 'life sciences', 'bipc', 'chemistry', 'b.pharm'],
    requiredSkills: ['Python (NumPy / Biopython)', 'Statistical Inference', 'Genomic & Clinical Data Formats', 'Machine Learning Basics', 'Reproducible Pipelines', 'Scientific Writing'],
    recommendedQualifications: [
      'B.Tech Biotechnology / B.Sc. Life Sciences / B.Pharm / M.Sc. Bioinformatics',
      'Interdisciplinary projects bridging biology and Python data analysis',
    ],
    difficultyLevel: 'Challenging',
    careerProgression: ['Bioinformatics Research Intern', 'Computational Biologist', 'Senior Bio-AI Scientist', 'Principal Genomics Lead'],
    industryOpportunities: ['Indian Biotech & Drug Discovery Startups', 'Genomics Diagnostics Labs', 'Pharma R&D Centres', 'Academic Research Institutes'],
    firstSteps: ['Learn Python basics and analyze an open biological or clinical dataset.', 'Explore sequence alignment & molecular data formats.', 'Publish a reproducible research notebook on GitHub.'],
  },
  {
    id: 'career-finance-chartered-management',
    title: 'Corporate Finance, Consulting & Business Strategy Leader',
    tagline: 'Drive financial modeling, strategic growth, valuation, and product-business decisions.',
    keywords: ['commerce', 'mec', 'cec', 'hec', 'b.com', 'm.com', 'bba', 'mba', 'ca', 'cs', 'cma', 'finance', 'accounting', 'economics', 'banking', 'consulting', 'management', 'business', 'marketing', 'hr'],
    requiredSkills: ['Financial Accounting & Valuation', 'Excel & Financial Modeling', 'Business Analytics / SQL', 'Market & Competitive Strategy', 'Structured Communication', 'Presentation & Case Solving'],
    recommendedQualifications: [
      'MEC/CEC/Commerce -> B.Com / BBA / CA / CS -> MBA (via CAT / XAT / NMAT) or direct analyst roles',
      'Case competitions, live financial models, or Summer Internship Programme (SIP) experience',
    ],
    difficultyLevel: 'Moderate',
    careerProgression: ['Business / Finance Intern (SIP)', 'Management Trainee / Financial Analyst', 'Associate Consultant / Finance Manager', 'VP Strategy / CFO Track'],
    industryOpportunities: ['Indian Investment Banking & Big-4 Advisory', 'Management Consulting Firms', 'FinTech & Consumer Startups', 'Corporate Treasury & FP&A'],
    firstSteps: ['Master Excel modeling, unit economics, and financial statement analysis.', 'Solve 15 consulting/business case studies with structured frameworks.', 'Add SQL or Power BI literacy to stand out in analytics-heavy MBA/B.Com placements.'],
  },
  {
    id: 'career-ai-product-manager',
    title: 'Technical Product Manager (AI & SaaS)',
    tagline: 'Define product strategy, align engineering & design, and turn user problems into shipped products.',
    keywords: ['product management', 'pm', 'strategy', 'startup', 'founder', 'management', 'leadership', 'communication', 'marketing', 'growth', 'entrepreneurship', 'mba', 'bba', 'b.tech'],
    requiredSkills: ['User Discovery & Problem Framing', 'Product Analytics & Metrics', 'PRDs & Prioritization', 'Technical Fluency (APIs & AI)', 'Experimentation & GTM', 'Cross-functional Leadership', 'SQL / Data Literacy'],
    recommendedQualifications: [
      'B.Tech / BBA / MBA (or Campus Founder / Product Internships)',
      'Demonstrated shipped side-project, hackathon leadership, or product teardown portfolio',
    ],
    difficultyLevel: 'Moderate',
    careerProgression: ['Product Management Intern', 'Associate Product Manager (APM)', 'Product Manager', 'Group PM / Head of Product'],
    industryOpportunities: ['APM Programs at Indian Tech Leaders', 'Venture-Backed AI & FinTech Startups', 'B2B SaaS Platforms', 'Consumer Internet Apps'],
    firstSteps: ['Write a crisp 1-page product teardown of an Indian app you use weekly.', 'Lead a college hackathon or buildathon team from user research to live demo.', 'Learn basic SQL & funnel instrumentation.'],
  },
  {
    id: 'career-cloud-devops-engineer',
    title: 'Cloud & Platform Infrastructure Engineer',
    tagline: 'Automate deployments, container orchestration, reliability, and developer velocity at cloud scale.',
    keywords: ['cloud', 'devops', 'docker', 'kubernetes', 'linux', 'aws', 'gcp', 'azure', 'terraform', 'ci/cd', 'infrastructure', 'sre', 'systems', 'b.tech', 'diploma'],
    requiredSkills: ['Linux & Shell Scripting', 'Docker & Containers', 'CI/CD Pipelines', 'Cloud Architecture (GCP/AWS)', 'Infrastructure as Code', 'Observability & Monitoring', 'Networking Fundamentals'],
    recommendedQualifications: [
      'B.Tech / B.E. / Diploma / BCA / M.Tech with hands-on Linux & cloud labs',
      'Deployed containerized microservices with CI/CD automation',
    ],
    difficultyLevel: 'Challenging',
    careerProgression: ['Cloud / SRE Intern', 'Platform Engineer', 'Senior Site Reliability Engineer', 'Principal Cloud Architect'],
    industryOpportunities: ['Cloud Hyperscalers in India', 'High-Scale SaaS & FinTech Infra Teams', 'DevTools Startups', 'Enterprise Cloud Transformation Units'],
    firstSteps: ['Containerize a multi-tier app using multi-stage Dockerfiles.', 'Set up automated test & build CI workflows on GitHub Actions.', 'Deploy a service cleanly to Google Cloud Run.'],
  },
  {
    id: 'career-cybersecurity-engineer',
    title: 'Cybersecurity & Application Security Engineer',
    tagline: 'Protect modern applications, cloud infrastructure, and user trust through offensive & defensive rigor.',
    keywords: ['security', 'cyber', 'cybersecurity', 'ctf', 'pentest', 'owasp', 'cryptography', 'network', 'ethical hacking', 'infosec', 'privacy', 'defense', 'appsec', 'threat modeling', 'cloud security', 'vulnerability'],
    requiredSkills: ['Networking & Protocols', 'Linux Internals', 'OWASP Top 10 & AppSec', 'Threat Modeling', 'Python / Bash Scripting', 'Cloud IAM & Hardening', 'Secure Code Review'],
    recommendedQualifications: [
      'B.Tech / Diploma / BCA / M.Tech with documented CTF write-ups or AppSec labs',
      'Foundational networking, Linux, and secure coding skills',
    ],
    difficultyLevel: 'Challenging',
    careerProgression: ['Security Analyst Intern', 'Application Security Engineer', 'Senior Security Architect', 'Head of Product Security'],
    industryOpportunities: ['Indian FinTech & UPI Security Teams', 'Cloud Security Vendors', 'Enterprise SOC & Red/Blue Teams', 'Security Consulting Firms'],
    firstSteps: ['Audit a sample web app against OWASP Top 10 risks.', 'Practice Linux & network diagnostics in safe labs.', 'Automate dependency & secret scanning in a Git repository.'],
  },
  {
    id: 'career-uiux-design-engineer',
    title: 'Product Designer & Design Engineer',
    tagline: 'Craft intuitive human-centered interfaces, design systems, and fluid interactive frontend experiences.',
    keywords: ['design', 'ui', 'ux', 'figma', 'typography', 'visual', 'creative', 'accessibility', 'motion', 'interface', 'prototyping', 'b.des', 'humanities', 'arts', 'html', 'css'],
    requiredSkills: ['Figma & Prototyping', 'Design Systems & Tokens', 'User Research & Flows', 'HTML / CSS / Tailwind', 'React Component Craft', 'Accessibility (WCAG)', 'Interaction Motion'],
    recommendedQualifications: [
      'B.Des / B.Tech / B.A. / Self-crafted portfolio with 2–3 end-to-end UX case studies',
      'Ability to bridge Figma prototypes and clean HTML/CSS/React components',
    ],
    difficultyLevel: 'Moderate',
    careerProgression: ['UI/UX Design Intern', 'Product Designer / Design Engineer', 'Senior Design Systems Lead', 'Head of Product Design'],
    industryOpportunities: ['Design-Led AI & Consumer Startups', 'Indian SaaS Product Teams', 'Digital Agencies & Design Studios'],
    firstSteps: ['Redesign an everyday Indian student workflow with clear user research.', 'Build a reusable accessible UI kit in Figma and HTML/CSS/React.', 'Run 5 usability tests and document iterations.'],
  },
  {
    id: 'career-embedded-robotics-engineer',
    title: 'Embedded Systems & Robotics Engineer',
    tagline: 'Build intelligent physical hardware, real-time firmware, and autonomous sensor-driven systems.',
    keywords: ['embedded', 'robotics', 'hardware', 'iot', 'ece', 'eee', 'mechanical', 'arduino', 'ros', 'c++', 'c', 'firmware', 'sensors', 'electronics', 'control', 'diploma'],
    requiredSkills: ['C / C++', 'Microcontrollers & RTOS', 'Digital Electronics & Protocols (I2C/SPI)', 'Control Systems / ROS2', 'Python for Simulation', 'Hardware Debugging', 'Edge AI Optimization'],
    recommendedQualifications: [
      'B.Tech / B.E. / Diploma in ECE, EEE, Mechanical, or Mechatronics',
      'Hands-on microcontroller or robotics builds with documented schematics & timing',
    ],
    difficultyLevel: 'Intensive',
    careerProgression: ['Embedded Firmware Intern', 'Robotics / Firmware Engineer', 'Senior Autonomy Engineer', 'Principal Hardware Architect'],
    industryOpportunities: ['EV & Automotive Electronics (Pune / Chennai / Bengaluru)', 'Drone & Robotics Startups', 'Semiconductor & IoT Firms', 'Industrial Automation'],
    firstSteps: ['Build a sensor-telemetry project with clean C/C++ state machines.', 'Simulate a PID or kinematics loop in Python.', 'Document circuit diagrams and real-time constraints clearly.'],
  },
  {
    id: 'career-quant-fintech-engineer',
    title: 'Quantitative & FinTech Systems Engineer',
    tagline: 'Engineer high-precision financial models, risk engines, and low-latency analytical systems.',
    keywords: ['quant', 'quantitative', 'trading', 'calculus', 'stochastic', 'rust', 'fintech', 'risk', 'c++'],
    requiredSkills: ['Probability & Stochastic Thinking', 'Python / C++', 'Time-Series Analysis', 'SQL & Columnar Stores', 'Algorithmic Optimization', 'Financial Modeling', 'Testing & Numerical Rigor'],
    recommendedQualifications: ['Strong Math/CS/Engineering background (MPC -> B.Tech/B.Sc./M.Tech)', 'Reproducible backtesting or financial-engine projects'],
    difficultyLevel: 'Intensive',
    careerProgression: ['Quant / FinTech Intern', 'Quantitative Developer', 'Senior Quant Engineer', 'Portfolio Systems Lead'],
    industryOpportunities: ['FinTech & Payment Infrastructure Teams', 'Quantitative Trading Desks', 'Banking Risk Analytics'],
    firstSteps: ['Implement a clean historical backtester without look-ahead bias.', 'Sharpen probability puzzles and C++/Python profiling.', 'Build a risk dashboard with strict numerical unit tests.'],
  },
];

function hasKeyword(text: string, kw: string): boolean {
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:^|[^a-z0-9+#])${escaped}(?:$|[^a-z0-9+#])`, 'i');
  return re.test(text);
}

function tokenizeProfile(profile: StudentProfile): string[] {
  const raw = [
    ...profile.favoriteSubjects,
    ...profile.interests,
    ...profile.currentSkills,
    ...profile.strengths,
    profile.educationLevel,
    profile.academicYear,
    profile.degreeOrStream,
    profile.preferredNextStream ?? '',
    profile.branchOrStream,
    profile.careerAmbitions,
    profile.shortTermGoal,
    profile.longTermGoal,
  ].join(' ');
  return raw
    .toLowerCase()
    .split(/[^a-z0-9+#/]+/)
    .filter((t) => t.length >= 2);
}

function normalizeSkillMatch(studentSkills: string[], requiredSkill: string): 'possessed' | 'needs_improvement' | 'missing' {
  const reqLower = requiredSkill.toLowerCase();
  const reqWords = reqLower.split(/[\s,/&()+-]+/).filter((w) => w.length >= 2);
  for (const s of studentSkills) {
    const sLower = s.toLowerCase().trim();
    if (!sLower) continue;
    if (reqLower.includes(sLower) || sLower.includes(reqLower)) {
      return 'possessed';
    }
    const overlap = reqWords.filter((w) => w.length > 2 && sLower.includes(w));
    if (overlap.length > 0) {
      return 'needs_improvement';
    }
  }
  return 'missing';
}

function isEarlyStageStudent(profile: StudentProfile): boolean {
  return (
    profile.educationLevel === 'School Education' ||
    profile.educationLevel === 'Intermediate Education'
  );
}

export class DemoAIProvider implements CareerAIService {
  public readonly providerType = 'demo' as const;

  public async generateCareers(rawProfile: StudentProfile): Promise<CareerDiscoveryResult> {
    const profile = normalizeStudentProfile(rawProfile);
    const tokens = tokenizeProfile(profile);
    const highIntentText = [
      ...profile.interests,
      profile.degreeOrStream,
      profile.preferredNextStream ?? '',
      profile.branchOrStream,
      profile.careerAmbitions,
      profile.shortTermGoal,
      profile.longTermGoal,
    ]
      .join(' ')
      .toLowerCase();
    const fullText = [
      ...profile.favoriteSubjects,
      ...profile.interests,
      ...profile.currentSkills,
      ...profile.strengths,
      profile.educationLevel,
      profile.degreeOrStream,
      profile.preferredNextStream ?? '',
      profile.branchOrStream,
      profile.careerAmbitions,
      profile.shortTermGoal,
      profile.longTermGoal,
    ]
      .join(' ')
      .toLowerCase();

    const eduLabel = formatIndianEducationSummary(profile);

    const scored = CAREER_ARCHETYPES.map((arch) => {
      let score = 48;
      const matchedKeywords: string[] = [];

      for (const kw of arch.keywords) {
        if (hasKeyword(highIntentText, kw)) {
          score += kw.length > 5 ? 13 : 8;
          matchedKeywords.push(kw);
        } else if (hasKeyword(fullText, kw)) {
          score += kw.length > 4 ? 7 : 4;
          matchedKeywords.push(kw);
        }
      }

      for (const req of arch.requiredSkills) {
        const match = normalizeSkillMatch(profile.currentSkills, req);
        if (match === 'possessed') score += 6;
        if (match === 'needs_improvement') score += 3;
      }

      for (const t of tokens) {
        if (t.length > 3 && arch.title.toLowerCase().includes(t)) {
          score += 5;
        }
      }

      const rawScore = score;
      const fit = Math.min(95, Math.max(58, rawScore));
      const missingSkills = arch.requiredSkills.filter(
        (req) => normalizeSkillMatch(profile.currentSkills, req) !== 'possessed'
      );

      const interestsSnippet =
        profile.interests.slice(0, 2).join(' & ') ||
        profile.branchOrStream ||
        profile.degreeOrStream ||
        'your core strengths';
      const skillsSnippet =
        profile.currentSkills.slice(0, 3).join(', ') || 'your foundational toolkit';

      const whyItMatches =
        matchedKeywords.length > 0
          ? `Tailored for your ${eduLabel} track: aligns with ${interestsSnippet} and builds on ${skillsSnippet}. Fits your ${profile.learningStyle.toLowerCase()} learning preference.`
          : `Strong transferable pathway from ${eduLabel}, leveraging your strengths (${profile.strengths.slice(0, 2).join(', ') || 'problem solving'}) at ${profile.dailyHours} hrs/day.`;

      return {
        rawScore,
        fit,
        recommendation: {
          id: arch.id,
          title: arch.title,
          tagline: arch.tagline,
          indicativeFitScore: fit,
          whyItMatches,
          requiredSkills: arch.requiredSkills,
          recommendedQualifications: arch.recommendedQualifications,
          difficultyLevel: arch.difficultyLevel,
          careerProgression: arch.careerProgression,
          industryOpportunities: arch.industryOpportunities,
          missingSkills,
          suggestedFirstSteps: arch.firstSteps,
        } satisfies CareerRecommendation,
      };
    })
      .sort((a, b) => b.rawScore - a.rawScore)
      .slice(0, 3)
      .map((entry, idx) => ({
        ...entry.recommendation,
        indicativeFitScore: Math.max(64, Math.min(94, entry.fit - idx * 4)),
      }));

    return {
      recommendations: scored,
      aiProvider: 'demo',
    };
  }

  public async generateRoadmap(
    rawProfile: StudentProfile,
    career: CareerRecommendation
  ): Promise<CareerRoadmap> {
    const profile = normalizeStudentProfile(rawProfile);
    const missing = career.missingSkills.length > 0 ? career.missingSkills : career.requiredSkills.slice(0, 3);
    const possessed = career.requiredSkills.filter((r) => !missing.includes(r));
    const hours = profile.dailyHours || 2;
    const paceLabel = hours >= 3 ? 'Accelerated' : hours >= 1.5 ? 'Steady' : 'Focused Micro-Sprint';
    const eduSummary = formatIndianEducationSummary(profile);
    const scoreSummary = formatAcademicPerformance(profile);
    const earlyStage = isEarlyStageStudent(profile);

    const isClass8to10 =
      profile.educationLevel === 'School Education' &&
      ['Class 8', 'Class 9', 'Class 10'].includes(profile.academicYear);
    const isDiploma = profile.educationLevel === 'Diploma Education';
    const isIntermediateOr1112 =
      profile.educationLevel === 'Intermediate Education' ||
      (profile.educationLevel === 'School Education' &&
        ['Class 11', 'Class 12'].includes(profile.academicYear));

    const stageMilestone6Title = isClass8to10
      ? `Class 10 Board Excellence & ${profile.preferredNextStream || 'Class 11 Stream'} Selection`
      : isIntermediateOr1112
        ? `Board Mastery + Relevant Entrance & Degree Applications (${profile.degreeOrStream || 'Stream'})`
        : isDiploma
          ? 'Polytechnic Capstone + Lateral Entry (ECET) / Industry Apprentice Prep'
          : `Flagship Portfolio Sprint & Indian Internship / Placement Drive`;

    const stageMilestone6Desc = isClass8to10
      ? `Protect strong board fundamentals while completing beginner hands-on builds to test if ${career.title} excites you before choosing your Class 11 / Intermediate stream.`
      : isIntermediateOr1112
        ? `Balance ${profile.boardOrUniversity || 'Board'} exam mastery with targeted preparation for relevant Indian entrance pathways (only where aligned with ${career.title}) and college shortlisting.`
        : isDiploma
          ? `Ship a practical diploma capstone demonstrating ${missing[0] ?? 'applied skills'} and decide clearly between direct technician/developer roles or B.Tech lateral entry.`
          : `Participate in an Indian hackathon/buildathon or ship a 2nd deployed project while applying to internships and campus placements for ${career.industryOpportunities[0] ?? 'target roles'}.`;

    const milestones: RoadmapMilestone[] = [
      {
        id: `ms-${Date.now()}-1`,
        horizon: '30-day',
        phase: 'Starting Point',
        title: `Baseline Audit & Study Rhythm (${eduSummary})`,
        description: `Consolidate your existing strengths (${possessed.slice(0, 3).join(', ') || profile.currentSkills.slice(0, 3).join(', ') || 'core fundamentals'}) and set up a ${paceLabel} (${hours}h/day) routine alongside academic commitments.`,
        priority: 'High',
        estimatedTime: '7 days',
        status: 'in_progress',
        resources: ['Official Documentation & Syllabus Alignment', 'Personal Skill Checklist'],
        deliverable: 'Configured study workspace + weekly time-block schedule',
      },
      {
        id: `ms-${Date.now()}-2`,
        horizon: '30-day',
        phase: 'Skill Acquisition',
        title: `Build Foundation #1: ${missing[0] ?? career.requiredSkills[0]}`,
        description: `Close your highest-leverage gap in ${missing[0] ?? career.requiredSkills[0]} using ${profile.learningStyle.toLowerCase()} exercises and targeted mini-drills.`,
        priority: 'High',
        estimatedTime: '2 weeks',
        status: 'not_started',
        resources: [`${missing[0] ?? 'Core Skill'} Official Reference`, 'Hands-on Concept Drills'],
        deliverable: `Working mini-module demonstrating ${missing[0] ?? 'core competency'}`,
      },
      {
        id: `ms-${Date.now()}-3`,
        horizon: '30-day',
        phase: 'Skill Acquisition',
        title: `Bridge Core Skill #2: ${missing[1] ?? career.requiredSkills[1] ?? 'Applied Problem Solving'}`,
        description: `Develop practical fluency in ${missing[1] ?? 'applied workflows'} connected to your short-term goal: "${profile.shortTermGoal || 'build strong academic & career readiness'}".`,
        priority: 'Medium',
        estimatedTime: '2 weeks',
        status: 'not_started',
        resources: ['Structured Practice Exercises', 'Concept Revision Notes'],
        deliverable: 'Annotated practice notebook + reusable templates',
      },
      {
        id: `ms-${Date.now()}-4`,
        horizon: '90-day',
        phase: 'Project Building',
        title: earlyStage
          ? `Build Starter Mini-Project for ${career.title}`
          : `Ship Flagship Portfolio Project #1 (${career.title})`,
        description: `Combine ${possessed[0] || 'your core strengths'} with ${missing[0] || 'newly acquired skills'} to build a real problem-solving project with clean documentation.`,
        priority: 'High',
        estimatedTime: '3 weeks',
        status: 'not_started',
        resources: ['Problem Scoping Guide', 'GitHub README & Demo Checklist'],
        deliverable: 'Working project + clean documentation',
      },
      {
        id: `ms-${Date.now()}-5`,
        horizon: '90-day',
        phase: 'Portfolio & Internships',
        title: earlyStage
          ? `Explore Foundations of ${missing[2] ?? 'Domain Literacy & Competitions'}`
          : `Deepen ${missing[2] ?? 'Testing, Deployment & Interview Prep'}`,
        description: earlyStage
          ? `Join school/inter competitions, science fairs, or beginner coding challenges to test your interest in real scenarios.`
          : `Harden your projects with automated checks, clean error handling, and deployment practices valued by Indian hiring teams.`,
        priority: 'High',
        estimatedTime: '2 weeks',
        status: 'not_started',
        resources: earlyStage
          ? ['School / Collegiate Competition Prep', 'Concept Flashcards']
          : ['Deployment & Cloud Hosting Guides', 'Automated Testing Patterns'],
        deliverable: earlyStage ? 'Competition / showcase entry' : 'Verified repository + live deployment link',
      },
      {
        id: `ms-${Date.now()}-6`,
        horizon: '6-month',
        phase: 'Portfolio & Internships',
        title: stageMilestone6Title,
        description: stageMilestone6Desc,
        priority: 'High',
        estimatedTime: '6 weeks',
        status: 'not_started',
        resources: earlyStage
          ? ['Stream & Degree Comparison Notes', 'Board Exam Revision Plan']
          : ['1-Page Indian Resume Checklist', 'Technical & HR Mock Interviews'],
        deliverable: earlyStage
          ? 'Academic target plan + 1 exploratory project'
          : '2 flagship projects + 20 targeted internship/placement applications',
      },
      {
        id: `ms-${Date.now()}-7`,
        horizon: 'long-term',
        phase: 'Career Readiness',
        title: `Progress Toward ${career.careerProgression[1] ?? career.title}`,
        description: `Align your multi-year trajectory with "${profile.longTermGoal || career.tagline}" through sustained academic consistency and real-world builds.`,
        priority: 'Medium',
        estimatedTime: '6–12 months',
        status: 'not_started',
        resources: ['Industry Case Studies', 'Peer Communities & Open Source'],
        deliverable: 'Verified portfolio & next academic/career milestone achieved',
      },
    ];

    return {
      careerId: career.id,
      careerTitle: career.title,
      startingPointSummary: `${profile.name || 'Student'} (${eduSummary}${profile.gradingFormat !== 'Not specified' && profile.academicScore ? `, ${scoreSummary}` : ''}) starting with ${profile.currentSkills.slice(0, 4).join(', ') || 'foundational skills'} at ${hours} hrs/day.`,
      currentSkillAssessment: `Bringing ${possessed.length} matching competencies (${possessed.join(', ') || 'foundational logic'}). Key growth areas for ${career.title}: ${missing.slice(0, 3).join(', ')}.`,
      generatedAt: new Date().toISOString(),
      aiProvider: 'demo',
      milestones,
    };
  }

  public async generateLearningPlan(
    rawProfile: StudentProfile,
    career: CareerRecommendation
  ): Promise<LearningPlan> {
    const profile = normalizeStudentProfile(rawProfile);
    const skillGaps: SkillGapItem[] = career.requiredSkills.map((skill, idx) => {
      const match = normalizeSkillMatch(profile.currentSkills, skill);
      const importance: SkillGapItem['importance'] =
        idx < 3 ? 'Core' : idx < 5 ? 'Recommended' : 'Bonus';
      const currentLevel = match === 'possessed' ? 74 : match === 'needs_improvement' ? 45 : 15;
      const targetLevel = importance === 'Core' ? 85 : 75;
      const rationale =
        match === 'possessed'
          ? `Already in your active toolkit; reinforce with applied ${career.title} edge cases.`
          : match === 'needs_improvement'
            ? `Partial overlap with your current skills; structured practice will build job-ready depth.`
            : `Missing core competency for ${career.title}; prioritize in your upcoming 30–90 day blocks.`;

      return {
        skill,
        status: match,
        importance,
        currentLevel,
        targetLevel,
        rationale,
      };
    });

    const missingOrWeak = skillGaps.filter((s) => s.status !== 'possessed');
    const stepTopics = missingOrWeak.length > 0 ? missingOrWeak : skillGaps;

    const learningSequence = stepTopics.slice(0, 4).map((gap, index) => ({
      step: index + 1,
      title: `Module ${index + 1}: ${gap.skill}`,
      focus: `Build applied mastery in ${gap.skill} tailored to ${career.title} workflows.`,
      suggestedResourceTypes: [
        `Official ${gap.skill} Documentation & Textbooks`,
        `${profile.learningStyle} Practice Labs`,
        'Revision Notes & Concept Checklists',
      ],
      practicalAssignment: `Create a focused mini-artifact demonstrating ${gap.skill} with clear validation and notes.`,
      milestoneOutcome: `Raise ${gap.skill} readiness from ${gap.currentLevel}% toward ${gap.targetLevel}%.`,
      estimatedWeeks: gap.importance === 'Core' ? 2 : 1,
    }));

    const totalMinutes = Math.max(45, Math.round((profile.dailyHours || 2) * 60));
    const learnMin = Math.round(totalMinutes * 0.3);
    const practiceMin = Math.round(totalMinutes * 0.25);
    const buildMin = Math.round(totalMinutes * 0.35);
    const reviewMin = Math.max(10, totalMinutes - learnMin - practiceMin - buildMin);

    const primaryGap = missingOrWeak[0]?.skill ?? career.requiredSkills[0];
    const secondaryGap = missingOrWeak[1]?.skill ?? career.requiredSkills[1] ?? 'Core Foundations';

    const dailyMission = [
      {
        id: `dm-${Date.now()}-1`,
        durationMinutes: learnMin,
        title: `Deep-Dive Concept Study: ${primaryGap}`,
        category: 'Learn' as const,
        description: `Study core concepts in ${primaryGap} using your ${profile.learningStyle.toLowerCase()} approach.`,
        completed: false,
      },
      {
        id: `dm-${Date.now()}-2`,
        durationMinutes: practiceMin,
        title: `Focused Drills: ${secondaryGap}`,
        category: 'Practice' as const,
        description: `Complete 2 targeted exercises or problem-solving drills reinforcing ${secondaryGap}.`,
        completed: false,
      },
      {
        id: `dm-${Date.now()}-3`,
        durationMinutes: buildMin,
        title: `Hands-On Build Block: ${career.title} Artifact`,
        category: 'Build' as const,
        description: `Apply today's ${primaryGap} concepts directly inside a working feature or prototype.`,
        completed: false,
      },
      {
        id: `dm-${Date.now()}-4`,
        durationMinutes: reviewMin,
        title: 'Daily Synthesis & Revision Log',
        category: 'Review' as const,
        description: 'Summarize 3 takeaways and note blockers for tomorrow’s study session.',
        completed: false,
      },
    ];

    const dailyTarget = totalMinutes;
    const weeklyOverview = [
      { day: 'Mon', plannedMinutes: dailyTarget, completedMinutes: 0 },
      { day: 'Tue', plannedMinutes: dailyTarget, completedMinutes: 0 },
      { day: 'Wed', plannedMinutes: dailyTarget, completedMinutes: 0 },
      { day: 'Thu', plannedMinutes: dailyTarget, completedMinutes: 0 },
      { day: 'Fri', plannedMinutes: dailyTarget, completedMinutes: 0 },
      { day: 'Sat', plannedMinutes: Math.round(dailyTarget * 1.15), completedMinutes: 0 },
      { day: 'Sun', plannedMinutes: Math.round(dailyTarget * 0.75), completedMinutes: 0 },
    ];

    return {
      careerTitle: career.title,
      skillGaps,
      learningSequence,
      dailyMission,
      weeklyOverview,
      aiProvider: 'demo',
      generatedAt: new Date().toISOString(),
    };
  }

  public async generateProjects(
    rawProfile: StudentProfile,
    career: CareerRecommendation,
    missingSkills: string[]
  ): Promise<ProjectsGenerationResult> {
    const profile = normalizeStudentProfile(rawProfile);
    const baseSkills = profile.currentSkills.slice(0, 3);
    const gapA = missingSkills[0] ?? career.requiredSkills[0] ?? 'System Architecture';
    const gapB = missingSkills[1] ?? career.requiredSkills[1] ?? 'Testing & Deployment';
    const gapC = missingSkills[2] ?? career.requiredSkills[2] ?? 'Data Modeling';

    const projects: ProjectBlueprint[] = [
      {
        id: `proj-${Date.now()}-1`,
        name: `${career.title.split(' ')[0]} Starter Explorer & Tracker`,
        problemStatement: `Students entering ${career.title} from ${formatIndianEducationSummary(profile)} need a hands-on starter build to practice ${gapA}.`,
        whyItMatters: `Builds immediate confidence by combining ${baseSkills[0] ?? 'foundational skills'} with ${gapA} in a weekend-sized scope.`,
        difficulty: 'Beginner',
        technologies: [...(baseSkills.length ? baseSkills.slice(0, 2) : ['Python']), gapA],
        implementationSteps: [
          `Design a clean workflow and data structure centered on ${gapA}.`,
          'Implement input validation and deterministic sample test cases.',
          'Document setup steps, screenshots, and learnings in README.',
        ],
        expectedOutcome: `Clean starter repository proving practical fluency in ${gapA}.`,
        skillsDemonstrated: [baseSkills[0] ?? 'Core Logic', gapA, 'Technical Documentation'],
        portfolioPresentationTips: [
          'Highlight the problem solved and include a 3-step quickstart.',
        ],
        estimatedHours: 12,
        savedToRoadmap: false,
        portfolioStatus: 'suggested',
      },
      {
        id: `proj-${Date.now()}-2`,
        name: `Campus & Workflow Studio for ${career.title.split('&')[0].trim()}`,
        problemStatement: `Indian students and teams spend hours doing manual ${gapA} and ${gapB} workflows across scattered tools.`,
        whyItMatters: `Strong internship-grade project: solves an authentic real-world workflow problem using ${gapA} + ${gapB}.`,
        difficulty: 'Intermediate',
        technologies: [baseSkills[0] ?? 'Python', gapA, gapB, 'Docker'],
        implementationSteps: [
          'Design modular core logic and clean API contracts.',
          `Integrate ${gapA} with clear loading, empty, and error states.`,
          `Add validation tests covering ${gapB} edge cases.`,
          'Deploy a live interactive demo and share your architecture notes.',
        ],
        expectedOutcome: 'Deployed interactive web application ready to showcase in Indian internship & placement interviews.',
        skillsDemonstrated: [gapA, gapB, 'End-to-End Delivery', 'Product Thinking'],
        portfolioPresentationTips: [
          'Include a system architecture diagram and measurable before/after results.',
          'Record a 60-second demo video for LinkedIn & campus placement resumes.',
        ],
        estimatedHours: 24,
        savedToRoadmap: false,
        portfolioStatus: 'suggested',
      },
      {
        id: `proj-${Date.now()}-3`,
        name: `Production-Grade ${career.title} Benchmark & Observatory`,
        problemStatement: `Real engineering teams need observability, accuracy benchmarking, and reliability guarantees around ${gapA} & ${gapC}.`,
        whyItMatters: `Differentiates your portfolio during competitive off-campus hiring by proving engineering rigor and evaluation.`,
        difficulty: 'Advanced',
        technologies: [baseSkills[0] ?? 'Python', gapA, gapB, gapC, 'CI/CD'],
        implementationSteps: [
          `Architect an extensible evaluation/benchmark runner for ${gapA} & ${gapC}.`,
          'Implement telemetry logging, latency/accuracy tracking, and failure alerts.',
          'Automate regression checks in CI and publish a concise engineering write-up.',
        ],
        expectedOutcome: 'Flagship capstone demonstrating production-grade engineering judgment.',
        skillsDemonstrated: ['System Architecture', gapA, gapB, gapC, 'Observability'],
        portfolioPresentationTips: [
          'Publish benchmark charts and explain trade-offs clearly.',
        ],
        estimatedHours: 36,
        savedToRoadmap: false,
        portfolioStatus: 'suggested',
      },
    ];

    return {
      projects,
      aiProvider: 'demo',
    };
  }

  public async streamChat(
    workspace: StudentWorkspace,
    userMessage: string,
    onChunk: (chunk: string) => void
  ): Promise<AgentChatResult> {
    const profile = normalizeStudentProfile(workspace.profile);
    const selectedCareer = workspace.careerRecommendations.find(
      (c) => c.id === workspace.selectedCareerId
    );
    const milestones = workspace.roadmap?.milestones ?? [];
    const completedMs = milestones.filter((m) => m.status === 'completed');
    const pendingMs = milestones.filter((m) => m.status !== 'completed');
    const missingGaps =
      workspace.learningPlan?.skillGaps.filter((g) => g.status === 'missing').map((g) => g.skill) ??
      selectedCareer?.missingSkills ??
      [];
    const savedProjects = workspace.projects.filter((p) => p.savedToRoadmap || p.portfolioStatus !== 'suggested');
    const lowerMsg = userMessage.toLowerCase();

    let reply = '';
    let proposedAction: ProposedAgentAction | undefined;

    const studentName = profile.name || 'there';
    const careerTitle = selectedCareer?.title || 'your target career';
    const eduSummary = formatIndianEducationSummary(profile);
    const perfSummary = formatAcademicPerformance(profile);
    const completionPct =
      milestones.length > 0 ? Math.round((completedMs.length / milestones.length) * 100) : 0;

    // Indian Education Pathway-Specific Queries
    if (
      (lowerMsg.includes('class 10') || lowerMsg.includes('10th')) &&
      (lowerMsg.includes('stream') || lowerMsg.includes('choose'))
    ) {
      reply = `Great time to plan carefully, **${studentName}**! Choosing your Class 11 / Intermediate stream after Class 10 sets your foundation in India:

- **MPC (Mathematics, Physics, Chemistry)**: Best if you want **B.Tech / B.E., AI & ML, Data Science, Architecture (B.Arch), Defence (NDA), or Physics/Math B.Sc.** Keeps Engineering, Computer Science, Commerce, and Design options open.
- **BiPC (Biology, Physics, Chemistry)**: Essential for **MBBS, BDS, AYUSH, B.Pharm, Biotechnology, and Allied Health Sciences** (via NEET / state CETs / CUET).
- **MEC / CEC / Commerce**: Ideal for **CA, CS, CMA, B.Com (Hons), BBA, Economics, FinTech, and MBA** tracks.
- **Humanities / Arts**: Strong for **Law (CLAT / BA LL.B), Design (NID/UCEED), Journalism, Psychology, Policy, and Civil Services (UPSC)**.

Based on your current profile (**${profile.favoriteSubjects.join(', ') || 'your favorite subjects'}** and **${profile.interests.join(', ') || 'your interests'}**), explore which subjects you enjoy solving daily for 2+ hours without fatigue.`;
    } else if (
      lowerMsg.includes('1st year mpc') ||
      (lowerMsg.includes('mpc') && lowerMsg.includes('what should i learn'))
    ) {
      reply = `For **1st Year MPC (Class 11 / Intermediate 1st Year)**, focus on two parallel tracks without burning out:

1. **Core MPC Concept Clarity**: Lock down Calculus basics, Vectors, Coordinate Geometry, Mechanics, and Atomic Structure / Chemical Bonding — these carry maximum weight in both **Board Exams** and **JEE / State EAMCET (EAPCET)**.
2. **Light Future-Skill Exploration (30–45 min on weekends)**: If you're drawn toward tech/AI (**${careerTitle}**), start basic **Python logic & problem solving** alongside your math — don't overload with heavy frameworks during 1st-year exam cycles.
3. **Weekly Discipline**: Keep a mistake notebook for Physics & Math numericals — reviewing errors beats solving 100 random questions.`;
    } else if (
      (lowerMsg.includes('intermediate') || lowerMsg.includes('2nd year') || lowerMsg.includes('inter')) &&
      (lowerMsg.includes('degree') || lowerMsg.includes('choose'))
    ) {
      reply = `In **Intermediate 2nd Year**, your stream directly shapes the smartest degree choices in India:

- **If MPC**: Compare **B.Tech / B.E.** (CSE, AI & ML, ECE, Mechanical via JEE Main / State EAMCET / BITSAT), **BCA / B.Sc. CS & Data Science** (via CUET / merit), or **B.Des** (via UCEED) if you love design + tech.
- **If BiPC**: Target **MBBS / BDS** (via NEET-UG) while keeping **B.Pharm, B.Sc. Biotechnology, Bioinformatics, or Allied Health** as strong parallel pathways.
- **If MEC / CEC**: Consider **B.Com (Hons), BBA, BA Economics, Integrated MBA (IPMAT), or CA/CS** alongside CUET-UG universities.

Looking at your profile (${eduSummary} · goal: *${profile.longTermGoal || careerTitle}*), prioritize protecting 2nd-year Board marks first while keeping 2–3 entrance/degree backups ready.`;
    } else if (lowerMsg.includes('diploma') && (lowerMsg.includes('ai') || lowerMsg.includes('computer'))) {
      reply = `**Yes — a Diploma in Computer Science / IT can absolutely move into AI Engineering!** Here is the most practical Indian pathway:

1. **Bridge Core Programming & Math**: Build strong fluency in **Python** (NumPy, Pandas) and strengthen **Linear Algebra & Probability** alongside your diploma coursework.
2. **Choose Your Post-Diploma Route**:
   - **Lateral Entry to B.Tech (2nd Year)** via **State ECET / Lateral Entry exams** — this gives you the full B.Tech credential preferred by many Indian product companies.
   - **Direct Tech Roles / Apprenticeships**: Ship 2 deployed full-stack or Python/AI projects (e.g. FastAPI + Gemini API) so startups judge you by working code.
3. **Next Move**: Start with a **Beginner Python + API project** in Project Studio right away.`;
    } else if (lowerMsg.includes('bca') && (lowerMsg.includes('placement') || lowerMsg.includes('final year'))) {
      reply = `For **BCA Final Year placement preparation** in India, focus on closing the exact gaps recruiters test:

1. **Coding & Core CS (Daily 60 min)**: Master **DSA basics** (Arrays, Strings, HashMaps, Linked Lists, SQL Queries) plus **DBMS, OS, and OOP** — these dominate BCA campus & off-campus interviews.
2. **2 Deployed Projects (Not Tutorial Clones)**: Have 2 live projects (e.g., Full-Stack React/Node or Python FastAPI + AI) with clean GitHub READMEs and live URLs.
3. **Decide Your Parallel Path — Job vs. MCA**: Apply actively to off-campus SDE/Analyst roles while deciding whether to write **NIMCET / CUET-PG** for an **MCA** at NITs or top universities if you want stronger product-company eligibility.`;
    } else if (lowerMsg.includes('week') || lowerMsg.includes('focus') || lowerMsg.includes('plan')) {
      const nextMs = pendingMs[0];
      const topGap = missingGaps[0] ?? 'your primary technical gap';
      reply = `Here is a focused weekly plan for **${studentName}** (${eduSummary}, ${profile.dailyHours} hrs/day):

- **Current Trajectory**: **${careerTitle}** (${completionPct}% roadmap completion — ${completedMs.length}/${milestones.length} milestones done).
- **#1 Priority Milestone**: ${nextMs ? `**${nextMs.title}** (${nextMs.horizon}, est. ${nextMs.estimatedTime})` : 'Generate or select your first roadmap milestone.'}
- **Skill Gap Focus**: Dedicate ~${Math.round(profile.dailyHours * 35)} minutes daily to closing **${topGap}**.
- **Portfolio Momentum**: ${savedProjects.length > 0 ? `Keep advancing **${savedProjects[0].name}** (${savedProjects[0].portfolioStatus}).` : 'Save a starter blueprint from Project Studio and ship a working prototype.'}

Would you like me to add a focused **${topGap} Sprint** to Today's Learning Mission?`;
      proposedAction = {
        id: `act-${Date.now()}`,
        type: 'add_daily_task',
        label: `Add "${topGap} Focus Sprint" to Today's Mission`,
        summary: `Adds a 40-minute Build/Practice block for ${topGap} into Today's Learning Mission.`,
        payload: {
          title: `Focused Sprint: ${topGap}`,
          durationMinutes: 40,
          category: 'Build',
          description: `Applied drill aligned with your ${careerTitle} weekly plan.`,
        },
        status: 'pending',
      };
    } else if (lowerMsg.includes('internship') || lowerMsg.includes('ready') || lowerMsg.includes('job')) {
      const completedProjects = workspace.projects.filter((p) => p.portfolioStatus === 'completed').length;
      const readinessEstimate = Math.min(
        92,
        Math.round(completionPct * 0.45 + completedProjects * 15 + Math.min(4, profile.currentSkills.length) * 8)
      );
      reply = `Here is an honest readiness assessment for **${studentName}** (${eduSummary}${profile.gradingFormat !== 'Not specified' && profile.academicScore ? `, ${perfSummary}` : ''}):

- **Indicative Readiness Snapshot**: ~**${readinessEstimate}%** toward Indian internship / entry-level competitiveness for **${careerTitle}**.
- **What’s Working**: You already bring **${profile.currentSkills.join(', ') || 'foundational skills'}** and have completed **${completedMs.length}** roadmap milestone(s).
- **What Indian Hiring Teams & Campus Drives Check Next**:
  1. **Closing Core Skill Gaps**: ${missingGaps.length > 0 ? missingGaps.slice(0, 3).join(', ') : 'Deepening system design & testing rigor'}.
  2. **Deployed Proof + DSA**: ${completedProjects > 0 ? `You have ${completedProjects} completed build(s) — add 1 more deployed project with measurable metrics and keep DSA practice steady.` : 'Ship at least 1–2 deployed projects from Project Studio and practice core DSA problems for online assessments.'}

Finish your next **2 high-priority milestones** and bookmark matching tracks in **Opportunity Radar**.`;
    } else if (lowerMsg.includes('gap') || lowerMsg.includes('skill') || lowerMsg.includes('missing')) {
      const weakGaps =
        workspace.learningPlan?.skillGaps
          .filter((g) => g.status === 'needs_improvement')
          .map((g) => g.skill) ?? [];
      reply = `Here is your live skill-gap breakdown for **${careerTitle}** (${eduSummary}):

- **Already Possessed**: ${profile.currentSkills.join(', ') || 'None recorded yet'}
- **Needs Improvement**: ${weakGaps.length > 0 ? weakGaps.join(', ') : 'Upgrade current skills into production-grade project workflows'}
- **Missing Essential Skills**: ${missingGaps.length > 0 ? missingGaps.join(', ') : 'No major gaps flagged — focus on advanced projects & interview prep'}

**Recommended Order**: Tackle **${missingGaps[0] ?? 'core fundamentals'}** first through **${profile.learningStyle.toLowerCase()}** practice.`;
    } else if (lowerMsg.includes('project')) {
      const suggested = workspace.projects.find((p) => p.portfolioStatus === 'suggested') ?? workspace.projects[0];
      if (suggested) {
        reply = `For **${careerTitle}**, prioritize **${suggested.name}** (*${suggested.difficulty}*, ~${suggested.estimatedHours} hrs).

**Why it fits your ${eduSummary} stage**: ${suggested.whyItMatters}

**Key Stack**: ${suggested.technologies.join(', ')}

**First Implementation Step**: ${suggested.implementationSteps[0]}

Confirm below if you'd like me to save this project to your active portfolio.`;
        proposedAction = {
          id: `act-${Date.now()}`,
          type: 'save_project',
          label: `Save "${suggested.name}" to Portfolio`,
          summary: `Marks ${suggested.name} as saved in your Project Studio.`,
          payload: { projectId: suggested.id },
          status: 'pending',
        };
      } else {
        reply = `Open **Project Studio** and generate tailored blueprints for **${careerTitle}** — then ask me again and I can help pick the highest-impact one.`;
      }
    } else if (lowerMsg.includes('roadmap') || lowerMsg.includes('update') || lowerMsg.includes('milestone')) {
      const targetGap = missingGaps[0] ?? 'Portfolio Case Study & Placement Prep';
      reply = `Your **${careerTitle}** roadmap currently has **${milestones.length} milestones** (${completedMs.length} completed, ${pendingMs.length} remaining).

To accelerate your short-term goal (*"${profile.shortTermGoal || 'build career readiness'}"*), I can add a targeted 30-day milestone focused on **${targetGap}**. Confirm below if you want me to append it to your roadmap.`;
      proposedAction = {
        id: `act-${Date.now()}`,
        type: 'add_milestone',
        label: `Add Milestone: "Ship ${targetGap} Mini-Deliverable"`,
        summary: `Appends a high-priority 30-day milestone for ${targetGap} to your roadmap.`,
        payload: {
          horizon: '30-day',
          phase: 'Skill Acquisition',
          title: `Ship ${targetGap} Mini-Deliverable`,
          description: `Practical sprint requested via AI Career Agent to close ${targetGap} for ${careerTitle}.`,
          priority: 'High',
          estimatedTime: '10 days',
          resources: [`${targetGap} Official Docs`, 'Targeted Practice Repo'],
          deliverable: `Working mini-project + README validating ${targetGap}`,
        },
        status: 'pending',
      };
    } else {
      reply = `I’m tracking your full Indian academic & career context (**${eduSummary}** · **${careerTitle}** · **${completionPct}%** roadmap progress · **${profile.currentSkills.length}** active skills).

Here’s my advice on *"${userMessage}"*:

1. **Anchor to your goal**: Keep daily effort connected to *${profile.shortTermGoal || 'building demonstrable skills and academic strength'}*.
2. **Next concrete move**: ${pendingMs[0] ? `Advance **${pendingMs[0].title}** (${pendingMs[0].estimatedTime})` : 'Select a career & generate your roadmap'} at **${profile.dailyHours} hrs/day**.
3. **Ask specifically**: Try asking *"I am in Class 10, what stream should I choose?"*, *"How can I get an internship in B.Tech 2nd year?"*, *"Analyze my skill gaps"*, or *"Update my roadmap"*.`;
    }

    const tokens = reply.split(/(\s+)/);
    for (const token of tokens) {
      onChunk(token);
      await new Promise((r) => setTimeout(r, 10));
    }

    return {
      content: reply,
      aiProvider: 'demo',
      proposedAction,
    };
  }
}
