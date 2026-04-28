export type RoundType = 'fe-round-1' | 'fe-round-2' | 'manager-round' | 'hr-round';
export type SessionStatus = 'active' | 'completed';

export interface InterviewConfig {
  round: RoundType;
  jd: string;
  focusAreas: string[];
  durationTarget: 30 | 45 | 60;
  pressureLevel: 'normal' | 'stress';
}

export interface InterviewMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ScoreDimension {
  name: string;
  score: number;
  comment: string;
}

export interface InterviewReport {
  overallScore: number;
  dimensions: ScoreDimension[];
  highlights: string[];
  improvements: string[];
  riskyQuestions: string[];
  weakPoints: string[];
  nextRoundReadiness: string;
  suggestedStarStories: StarStorySuggestion[];
}

export interface StarStorySuggestion {
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  tags: string[];
}

export interface InterviewSession {
  id: string;
  config: InterviewConfig;
  messages: InterviewMessage[];
  report: InterviewReport | null;
  status: SessionStatus;
  createdAt: number;
  completedAt: number | null;
  accumulatedSeconds: number;
}

export interface WeakPoint {
  area: string;
  frequency: number;
  lastSeen: number;
  sessionIds: string[];
}

export interface StarStory {
  id: string;
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  tags: string[];
  createdAt: number;
}

export const ROUND_LABELS: Record<RoundType, string> = {
  'fe-round-1': '前端一面',
  'fe-round-2': '前端二面',
  'manager-round': '主管面',
  'hr-round': 'HR面',
};

export const FOCUS_AREA_OPTIONS = [
  'AI工程化',
  'H5化项目',
  '工程治理',
  '架构设计',
  '监控埋点',
  '业务影响力',
  '跨团队协作',
  '性能优化',
  '微前端',
];
