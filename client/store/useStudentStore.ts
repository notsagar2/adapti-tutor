'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CourseKey } from '@/lib/courseData';

export type PedagogyStyle = 'step_by_step' | 'analogy_based' | 'visual_hint' | 'socratic';
export type ProficiencyLevel = 'beginner' | 'intermediate' | 'advanced';
export type Tier = 'school' | 'college';
export type Mood = 'confident' | 'neutral' | 'frustrated' | 'confused';

export interface Mastery {
  topicId: string;
  level: number; // 0..1
  evidenceCount: number;
  lastAssessed: number;
}

export interface WeakArea {
  topicId: string;
  severity: 'mild' | 'moderate' | 'severe';
  patterns: string[];
  occurrences: number;
  lastSeen: number;
}

export interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  style?: PedagogyStyle;
  ts: number;
  focusTopic?: string;
}

export interface Session {
  id: string;
  courseKey: CourseKey;
  topicId: string;
  messages: ChatMsg[];
  startedAt: number;
  endedAt?: number;
  breakthroughs: string[];
  mistakes: { pattern: string; topicId: string }[];
  summary?: string;
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  difficulty: 'easy' | 'medium' | 'hard';
  hint: string;
  explanation: string;
}

export interface QuizResult {
  id: string;
  topicId: string;
  score: number;
  total: number;
  completedAt: number;
  questionResults: { qid: string; userIndex: number; correct: boolean }[];
}

export interface StudentState {
  // Auth / user
  isAuthed: boolean;
  email: string | null;
  name: string | null;

  // Onboarding
  onboarded: boolean;
  tier: Tier | null;
  courseKey: CourseKey | null;
  level: ProficiencyLevel | null;
  preferredStyle: PedagogyStyle | 'auto';

  // Adaptive state
  mastery: Mastery[];
  weakAreas: WeakArea[];
  mood: Mood;
  frustrationCount: number;
  currentStyle: PedagogyStyle;
  styleEffectiveness: Record<PedagogyStyle, { attempts: number; successes: number }>;

  // Sessions & quizzes
  sessions: Session[];
  currentSessionId: string | null;
  quizzes: QuizResult[];

  // Streak / meta
  streakDays: number;
  lastActive: number | null;
  totalMessages: number;
  lastTopicId: string | null;

  // Actions
  signIn: (email: string, name: string) => void;
  signOut: () => void;
  completeOnboarding: (args: { tier: Tier; courseKey: CourseKey; level: ProficiencyLevel; preferredStyle: PedagogyStyle | 'auto' }) => void;
  startSession: (topicId: string) => string;
  appendMessage: (sessionId: string, msg: ChatMsg) => void;
  endSession: (sessionId: string, summary: string) => void;
  recordBreakthrough: (sessionId: string, topicId: string) => void;
  recordMistake: (sessionId: string, topicId: string, pattern: string) => void;
  setStyle: (s: PedagogyStyle) => void;
  setMood: (m: Mood) => void;
  bumpFrustration: () => void;
  resetFrustration: () => void;
  saveQuizResult: (r: QuizResult) => void;
  tickStreak: () => void;
  reset: () => void;
}

const emptyStyleStats = {
  step_by_step: { attempts: 0, successes: 0 },
  analogy_based: { attempts: 0, successes: 0 },
  visual_hint: { attempts: 0, successes: 0 },
  socratic: { attempts: 0, successes: 0 },
};

const initial: Omit<StudentState, keyof Actions> = {
  isAuthed: false,
  email: null,
  name: null,
  onboarded: false,
  tier: null,
  courseKey: null,
  level: null,
  preferredStyle: 'auto',
  mastery: [],
  weakAreas: [],
  mood: 'neutral',
  frustrationCount: 0,
  currentStyle: 'step_by_step',
  styleEffectiveness: { ...emptyStyleStats },
  sessions: [],
  currentSessionId: null,
  quizzes: [],
  streakDays: 0,
  lastActive: null,
  totalMessages: 0,
  lastTopicId: null,
};

type Actions = Pick<
  StudentState,
  | 'signIn'
  | 'signOut'
  | 'completeOnboarding'
  | 'startSession'
  | 'appendMessage'
  | 'endSession'
  | 'recordBreakthrough'
  | 'recordMistake'
  | 'setStyle'
  | 'setMood'
  | 'bumpFrustration'
  | 'resetFrustration'
  | 'saveQuizResult'
  | 'tickStreak'
  | 'reset'
>;

export const useStudentStore = create<StudentState>()(
  persist(
    (set, get) => ({
      ...initial,

      signIn: (email, name) => set({ isAuthed: true, email, name }),

      signOut: () => set({ ...initial }),

      completeOnboarding: ({ tier, courseKey, level, preferredStyle }) =>
        set({
          onboarded: true,
          tier,
          courseKey,
          level,
          preferredStyle,
          currentStyle: preferredStyle === 'auto' ? 'step_by_step' : preferredStyle,
        }),

      startSession: (topicId) => {
        const id = 's_' + Math.random().toString(36).slice(2, 10);
        const courseKey = get().courseKey!;
        const session: Session = {
          id,
          courseKey,
          topicId,
          messages: [],
          startedAt: Date.now(),
          breakthroughs: [],
          mistakes: [],
        };
        set({
          sessions: [session, ...get().sessions],
          currentSessionId: id,
          lastTopicId: topicId,
        });
        return id;
      },

      appendMessage: (sessionId, msg) =>
        set((s) => ({
          sessions: s.sessions.map((x) =>
            x.id === sessionId ? { ...x, messages: [...x.messages, msg] } : x
          ),
          totalMessages: s.totalMessages + 1,
        })),

      endSession: (sessionId, summary) =>
        set((s) => ({
          sessions: s.sessions.map((x) =>
            x.id === sessionId ? { ...x, endedAt: Date.now(), summary } : x
          ),
          currentSessionId: null,
        })),

      recordBreakthrough: (sessionId, topicId) =>
        set((s) => {
          const mastery = [...s.mastery];
          const existing = mastery.find((m) => m.topicId === topicId);
          if (existing) {
            existing.level = Math.min(1, existing.level + 0.15);
            existing.evidenceCount += 1;
            existing.lastAssessed = Date.now();
          } else {
            mastery.push({ topicId, level: 0.35, evidenceCount: 1, lastAssessed: Date.now() });
          }
          const weakAreas = s.weakAreas.filter(
            (w) => w.topicId !== topicId || (mastery.find((m) => m.topicId === topicId)?.level ?? 0) < 0.7
          );
          return {
            mastery,
            weakAreas,
            sessions: s.sessions.map((x) =>
              x.id === sessionId ? { ...x, breakthroughs: [...x.breakthroughs, topicId] } : x
            ),
          };
        }),

      recordMistake: (sessionId, topicId, pattern) =>
        set((s) => {
          const weakAreas = [...s.weakAreas];
          const existing = weakAreas.find((w) => w.topicId === topicId);
          if (existing) {
            existing.occurrences += 1;
            existing.lastSeen = Date.now();
            if (!existing.patterns.includes(pattern)) existing.patterns.push(pattern);
            if (existing.occurrences >= 4) existing.severity = 'severe';
            else if (existing.occurrences >= 2) existing.severity = 'moderate';
          } else {
            weakAreas.push({
              topicId,
              severity: 'mild',
              patterns: [pattern],
              occurrences: 1,
              lastSeen: Date.now(),
            });
          }
          return {
            weakAreas,
            sessions: s.sessions.map((x) =>
              x.id === sessionId ? { ...x, mistakes: [...x.mistakes, { pattern, topicId }] } : x
            ),
          };
        }),

      setStyle: (s) => set({ currentStyle: s }),
      setMood: (m) => set({ mood: m }),
      bumpFrustration: () => set((s) => ({ frustrationCount: Math.min(5, s.frustrationCount + 1) })),
      resetFrustration: () => set({ frustrationCount: 0 }),

      saveQuizResult: (r) =>
        set((s) => {
          const mastery = [...s.mastery];
          const topic = mastery.find((m) => m.topicId === r.topicId);
          const accuracy = r.score / r.total;
          if (topic) {
            topic.level = Math.min(1, topic.level + accuracy * 0.25);
            topic.evidenceCount += r.total;
            topic.lastAssessed = Date.now();
          } else {
            mastery.push({
              topicId: r.topicId,
              level: 0.2 + accuracy * 0.4,
              evidenceCount: r.total,
              lastAssessed: Date.now(),
            });
          }
          return { quizzes: [r, ...s.quizzes], mastery };
        }),

      tickStreak: () =>
        set((s) => {
          const now = Date.now();
          if (!s.lastActive) return { streakDays: 1, lastActive: now };
          const days = Math.floor((now - s.lastActive) / (1000 * 60 * 60 * 24));
          if (days === 0) return { lastActive: now };
          if (days === 1) return { streakDays: s.streakDays + 1, lastActive: now };
          return { streakDays: 1, lastActive: now };
        }),

      reset: () => set({ ...initial }),
    }),
    {
      name: 'adapti-student-store-v1',
    }
  )
);
