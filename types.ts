export interface Skill {
  id: string;
  name: string;
  verified: boolean;
  category: 'core' | 'soft' | 'tool';
}

export interface Stage {
  id: string;
  title: string;
  description: string;
  duration: string; // e.g., "4-6 weeks"
  skills: Skill[];
}

export interface Roadmap {
  domain: string;
  stages: Stage[];
}

export interface Resource {
  title: string;
  url: string;
  type: 'video' | 'certification';
  platform?: string;
}

export interface Project {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  description: string;
  techStack: string[];
  learningGoal: string;
}

export interface MarketInsight {
  skill: string;
  demand: number; // 0-100
  difficulty: number; // 0-100
}

export interface InterviewResult {
  score: number;
  feedback: string;
  missingConcepts: string[];
}

export interface PivotSkill {
  name: string;
  description: string;
  reason: string;
}

export interface JobRoleInsight {
  id: string;
  title: string;
  description: string;
  avgSalary: string;
}

export interface JobOpportunity {
  id: string;
  role: string;
  type: 'job' | 'internship';
  company: string;
  location: string;
  url: string;
}

export interface CareerState {
  currentDomain: string | null;
  roadmap: Roadmap | null;
  resources: Resource[];
  projects: Project[];
  marketInsights: MarketInsight[];
  jobRoleInsights: JobRoleInsight[];
  opportunities: JobOpportunity[];
  isGenerating: boolean;
  error: string | null;
}