export type NodeState = 'locked' | 'active' | 'completed' | 'remediation';

export interface CourseSummary {
  _id: string;
  courseId: string;
  title: string;
  description: string;
  track: 'university' | 'school';
  difficulty: string;
  estTime: string;
  tags: string[];
}

export interface CourseTopicNode {
  slug: string;
  title: string;
  summary: string;
  order: number;
  difficulty: string;
  estTime: string;
  prerequisites: string[];
  state: NodeState;
  masteryScore?: number;
  completedAt?: string;
}

export interface CourseDetail {
  course: CourseSummary;
  topics: CourseTopicNode[];
  summary: {
    completed: number;
    total: number;
    percent: number;
  };
}

export type LessonModuleType = 'concept' | 'comparison' | 'syntax' | 'note';

export interface LessonModule {
  type: LessonModuleType;
  header?: string;
  body?: string;
  bullets?: string[];
  before?: string;
  after?: string;
  beforeLabel?: string;
  afterLabel?: string;
  language?: string;
  code?: string;
  tone?: 'info' | 'warn' | 'success';
}

export interface LessonContent {
  topicMetadata: {
    difficulty: string;
    estTime: string;
  };
  intro?: string;
  modules: LessonModule[];
  verification: {
    type: 'conversational_nudge';
    prompt: string;
    rubric?: string;
  };
  generatedAt?: string;
}

export interface TopicDetail {
  topic: {
    slug: string;
    title: string;
    summary: string;
    difficulty: string;
    estTime: string;
    prerequisites: string[];
    content: LessonContent;
  };
  progress: {
    status: 'active' | 'completed' | 'remediation';
    masteryScore?: number;
    attempts: number;
    lastFeedback?: string;
  };
}

export interface VerifyResult {
  score: number;
  verdict: 'completed' | 'active' | 'remediation';
  feedback: string;
  missedConcepts: string[];
  unlocked: string[];
}

export interface CompleteResult {
  status: 'completed';
  topic: { slug: string; title: string };
  unlocked: { slug: string; title: string }[];
}
