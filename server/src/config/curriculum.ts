// Curriculum map: course + level → starter topic pool and complexity lens.
// Drives prompt scoping, quiz topic selection, and next-step recommendations
// so that "DSA beginner" and "DSA advanced" feel like different courses even
// when they nominally share a topic (e.g. arrays).

export type CourseKey = 'dsa' | 'calculus' | 'physics' | 'web';
export type Tier = 'school' | 'college';
export type Level = 'beginner' | 'intermediate' | 'advanced';

export interface CourseCurriculum {
  key: CourseKey;
  title: string;
  tier: Tier;
  topicsByLevel: Record<Level, string[]>;
  complexityLens: Record<Level, string>;
  // Knowledge graph: a topic is "unlocked" only when every prerequisite has
  // mastery ≥ UNLOCK_THRESHOLD. Keys are normalized (lowercase) topic labels
  // that appear in topicsByLevel above.
  prerequisites: Record<string, string[]>;
}

export const UNLOCK_THRESHOLD = 0.6;

export const CURRICULUM: Record<CourseKey, CourseCurriculum> = {
  dsa: {
    key: 'dsa',
    title: 'Data Structures & Algorithms',
    tier: 'college',
    topicsByLevel: {
      beginner: [
        'arrays',
        'strings',
        'basic recursion',
        'linked lists basics',
        'stacks and queues',
      ],
      intermediate: [
        'binary search',
        'sorting algorithms',
        'hash maps',
        'trees and BSTs',
        'two pointers',
        'sliding window',
      ],
      advanced: [
        'graphs',
        'dynamic programming',
        'advanced recursion and backtracking',
        'greedy algorithms',
        'segment trees',
        'topological sort',
        'dijkstra and shortest paths',
      ],
    },
    complexityLens: {
      beginner:
        'Focus on "what is it, how do I declare it, walk through examples by hand". Avoid Big-O, pointers math, and cache locality. Prioritize syntax comfort and mental models.',
      intermediate:
        'Introduce time/space complexity, common patterns (two pointers, sliding window, recursion tree), and when to choose one structure over another. Expect the student to know syntax.',
      advanced:
        'Lead with asymptotic analysis, amortized cost, memory locality, proof of correctness, and algorithmic tradeoffs. Skip elementary syntax — go straight to the tricky parts.',
    },
    prerequisites: {
      'arrays': [],
      'strings': [],
      'basic recursion': ['arrays'],
      'linked lists basics': ['arrays'],
      'stacks and queues': ['arrays'],
      'binary search': ['arrays'],
      'sorting algorithms': ['arrays'],
      'hash maps': ['arrays'],
      'two pointers': ['arrays'],
      'sliding window': ['arrays'],
      'trees and BSTs': ['basic recursion', 'linked lists basics'],
      'graphs': ['trees and BSTs'],
      'dynamic programming': ['basic recursion'],
      'advanced recursion and backtracking': ['basic recursion'],
      'greedy algorithms': ['sorting algorithms'],
      'segment trees': ['trees and BSTs'],
      'topological sort': ['graphs'],
      'dijkstra and shortest paths': ['graphs'],
    },
  },
  calculus: {
    key: 'calculus',
    title: 'Calculus I — Limits & Derivatives',
    tier: 'college',
    topicsByLevel: {
      beginner: ['limits basics', 'one-sided limits', 'continuity', 'intuition for derivatives'],
      intermediate: [
        'derivative rules (power, product, quotient)',
        'chain rule',
        'implicit differentiation',
        'related rates',
      ],
      advanced: [
        'optimization problems',
        'linear approximation and differentials',
        'epsilon-delta proofs',
        'L\'Hopital\'s rule',
        'higher-order derivatives',
      ],
    },
    complexityLens: {
      beginner:
        'Build intuition before formalism. Use graphs and plain-English explanations. Avoid epsilon-delta.',
      intermediate:
        'Connect rules to their geometric meaning. Show multi-step problems where rules combine.',
      advanced:
        'Use precise notation and formal definitions. Derive rules from first principles when useful.',
    },
    prerequisites: {
      'limits basics': [],
      'one-sided limits': ['limits basics'],
      'continuity': ['limits basics'],
      'intuition for derivatives': ['limits basics'],
      'derivative rules (power, product, quotient)': ['intuition for derivatives'],
      'chain rule': ['derivative rules (power, product, quotient)'],
      'implicit differentiation': ['chain rule'],
      'related rates': ['implicit differentiation'],
      'optimization problems': ['derivative rules (power, product, quotient)'],
      'linear approximation and differentials': ['derivative rules (power, product, quotient)'],
      "L'Hopital's rule": ['chain rule'],
      'epsilon-delta proofs': ['continuity'],
      'higher-order derivatives': ['chain rule'],
    },
  },
  physics: {
    key: 'physics',
    title: 'Class 11 — Mechanics',
    tier: 'school',
    topicsByLevel: {
      beginner: ['units and measurement', 'scalars and vectors', 'uniform motion', 'basic kinematics'],
      intermediate: ['SUVAT equations', 'projectile motion', "Newton's laws", 'friction'],
      advanced: [
        'work energy theorem',
        'conservation of momentum',
        'circular motion dynamics',
        'rotational mechanics',
      ],
    },
    complexityLens: {
      beginner:
        'Use everyday examples (cars, balls, ramps). Draw free body diagrams step by step. Avoid calculus.',
      intermediate:
        'Introduce vectors formally, use SUVAT freely, expect comfort with simple algebra.',
      advanced:
        'Derive equations, use calculus where natural, discuss edge cases and non-inertial frames.',
    },
    prerequisites: {
      'units and measurement': [],
      'scalars and vectors': [],
      'uniform motion': ['units and measurement'],
      'basic kinematics': ['uniform motion', 'scalars and vectors'],
      'SUVAT equations': ['basic kinematics'],
      'projectile motion': ['SUVAT equations'],
      "Newton's laws": ['basic kinematics'],
      'friction': ["Newton's laws"],
      'work energy theorem': ["Newton's laws"],
      'conservation of momentum': ["Newton's laws"],
      'circular motion dynamics': ["Newton's laws"],
      'rotational mechanics': ['circular motion dynamics'],
    },
  },
  web: {
    key: 'web',
    title: 'Modern Web Development',
    tier: 'college',
    topicsByLevel: {
      beginner: ['HTML basics', 'CSS selectors and box model', 'flexbox', 'JavaScript variables and functions'],
      intermediate: [
        'DOM manipulation',
        'ES6+ (let/const, arrow functions, destructuring)',
        'promises and async/await',
        'React components and props',
        'React hooks (useState, useEffect)',
      ],
      advanced: [
        'React performance and memoization',
        'server components and Next.js App Router',
        'state management patterns',
        'SSR vs SSG vs ISR',
        'web performance and Core Web Vitals',
      ],
    },
    complexityLens: {
      beginner:
        'Start with what the browser shows. Build tiny runnable examples. Avoid build tools and frameworks.',
      intermediate:
        'Explain the "why" behind patterns. Compare approaches. Expect the student to read and write small apps.',
      advanced:
        'Focus on architecture, performance tradeoffs, and framework internals. Assume fluency with JS and React basics.',
    },
    prerequisites: {
      'HTML basics': [],
      'CSS selectors and box model': ['HTML basics'],
      'flexbox': ['CSS selectors and box model'],
      'JavaScript variables and functions': [],
      'DOM manipulation': ['JavaScript variables and functions', 'HTML basics'],
      'ES6+ (let/const, arrow functions, destructuring)': ['JavaScript variables and functions'],
      'promises and async/await': ['ES6+ (let/const, arrow functions, destructuring)'],
      'React components and props': ['ES6+ (let/const, arrow functions, destructuring)'],
      'React hooks (useState, useEffect)': ['React components and props'],
      'React performance and memoization': ['React hooks (useState, useEffect)'],
      'server components and Next.js App Router': ['React hooks (useState, useEffect)'],
      'state management patterns': ['React hooks (useState, useEffect)'],
      'SSR vs SSG vs ISR': ['server components and Next.js App Router'],
      'web performance and Core Web Vitals': ['React performance and memoization'],
    },
  },
};

// Knowledge-graph unlock check. A topic is unlocked when every prerequisite
// has mastery ≥ UNLOCK_THRESHOLD on the student's profile. Topics with no
// prerequisites (foundations) are always unlocked.
export const isTopicUnlocked = (
  courseKey: string | null | undefined,
  topic: string,
  masteredTopics: Array<{ topic: string; masteryLevel: number }>
): boolean => {
  const c = getCurriculum(courseKey);
  if (!c) return true;
  const prereqs = c.prerequisites[topic] || [];
  if (prereqs.length === 0) return true;
  const masteryOf = (t: string): number => {
    const hit = masteredTopics.find(
      (m) => m.topic.toLowerCase() === t.toLowerCase()
    );
    return hit?.masteryLevel || 0;
  };
  return prereqs.every((p) => masteryOf(p) >= UNLOCK_THRESHOLD);
};

export const firstUnlockedTopic = (
  courseKey: string | null | undefined,
  level: Level,
  masteredTopics: Array<{ topic: string; masteryLevel: number }>
): string | undefined => {
  const pool = getCurriculumTopics(courseKey, level);
  return pool.find((t) => isTopicUnlocked(courseKey, t, masteredTopics));
};

export const getCurriculum = (key: string | null | undefined): CourseCurriculum | undefined => {
  if (!key) return undefined;
  return CURRICULUM[key as CourseKey];
};

export const getCurriculumTopics = (
  key: string | null | undefined,
  level: Level = 'beginner'
): string[] => {
  const c = getCurriculum(key);
  if (!c) return [];
  return c.topicsByLevel[level] || c.topicsByLevel.beginner;
};

export const getComplexityLens = (
  key: string | null | undefined,
  level: Level = 'beginner'
): string | undefined => {
  const c = getCurriculum(key);
  return c?.complexityLens[level];
};

export const ALLOWED_COURSE_KEYS: CourseKey[] = ['dsa', 'calculus', 'physics', 'web'];
export const ALLOWED_TIERS: Tier[] = ['school', 'college'];
