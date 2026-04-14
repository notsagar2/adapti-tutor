export type CourseKey = 'dsa' | 'calculus' | 'physics' | 'web';

export interface Course {
  key: CourseKey;
  title: string;
  tier: 'school' | 'college';
  emoji: string;
  tagline: string;
  topics: Topic[];
}

export interface Topic {
  id: string;
  title: string;
  blurb: string;
  prerequisites: string[];
  subtopics: string[];
}

export const COURSES: Course[] = [
  {
    key: 'dsa',
    title: 'B.Tech CSE — Data Structures',
    tier: 'college',
    emoji: '🧩',
    tagline: 'From arrays to graphs — the algorithmic toolkit.',
    topics: [
      { id: 'arrays', title: 'Arrays & Strings', blurb: 'Index, iterate, transform.', prerequisites: [], subtopics: ['Traversal', 'Two Pointers', 'Sliding Window'] },
      { id: 'linked_lists', title: 'Linked Lists', blurb: 'Nodes connected by references.', prerequisites: ['arrays'], subtopics: ['Singly', 'Doubly', 'Cycle Detection'] },
      { id: 'stacks_queues', title: 'Stacks & Queues', blurb: 'LIFO and FIFO in disguise.', prerequisites: ['arrays'], subtopics: ['Monotonic Stack', 'Deque'] },
      { id: 'recursion', title: 'Recursion', blurb: 'Functions calling themselves with purpose.', prerequisites: ['stacks_queues'], subtopics: ['Base Cases', 'Recursive Step', 'Call Stack'] },
      { id: 'trees', title: 'Trees & BSTs', blurb: 'Hierarchical data and traversals.', prerequisites: ['recursion'], subtopics: ['DFS', 'BFS', 'Balancing'] },
      { id: 'graphs', title: 'Graphs', blurb: 'Vertices, edges, and shortest paths.', prerequisites: ['trees'], subtopics: ['BFS/DFS', 'Dijkstra', 'Topological Sort'] },
      { id: 'dp', title: 'Dynamic Programming', blurb: 'Overlapping subproblems, optimal substructure.', prerequisites: ['recursion'], subtopics: ['Memoization', 'Tabulation'] },
    ],
  },
  {
    key: 'calculus',
    title: 'Calculus I — Limits & Derivatives',
    tier: 'college',
    emoji: '📐',
    tagline: 'The mathematics of change.',
    topics: [
      { id: 'limits', title: 'Limits', blurb: 'What values approach without quite reaching.', prerequisites: [], subtopics: ['Left/Right', 'Infinity', 'Squeeze'] },
      { id: 'continuity', title: 'Continuity', blurb: 'Unbroken functions.', prerequisites: ['limits'], subtopics: ['Types of Discontinuity'] },
      { id: 'derivatives', title: 'Derivatives', blurb: 'Instantaneous rate of change.', prerequisites: ['limits'], subtopics: ['Power Rule', 'Product Rule', 'Chain Rule'] },
      { id: 'applications', title: 'Applications of Derivatives', blurb: 'Optimization and motion.', prerequisites: ['derivatives'], subtopics: ['Max/Min', 'Related Rates'] },
    ],
  },
  {
    key: 'physics',
    title: 'Class 11 — Mechanics',
    tier: 'school',
    emoji: '🚀',
    tagline: 'Motion, forces, and the laws that govern them.',
    topics: [
      { id: 'kinematics', title: 'Kinematics', blurb: 'Describing motion without causes.', prerequisites: [], subtopics: ['Velocity', 'Acceleration', 'SUVAT'] },
      { id: 'newton', title: "Newton's Laws", blurb: 'Forces cause acceleration.', prerequisites: ['kinematics'], subtopics: ['Inertia', 'F=ma', 'Action-Reaction'] },
      { id: 'work_energy', title: 'Work & Energy', blurb: 'Conserved quantities in motion.', prerequisites: ['newton'], subtopics: ['KE', 'PE', 'Conservation'] },
    ],
  },
  {
    key: 'web',
    title: 'Modern Web Development',
    tier: 'college',
    emoji: '🌐',
    tagline: 'React, state, and the DOM.',
    topics: [
      { id: 'html_css', title: 'HTML & CSS', blurb: 'Structure and style.', prerequisites: [], subtopics: ['Flexbox', 'Grid', 'Selectors'] },
      { id: 'js_basics', title: 'JavaScript Essentials', blurb: 'The language of the browser.', prerequisites: ['html_css'], subtopics: ['Closures', 'Promises', 'ES6'] },
      { id: 'react', title: 'React Fundamentals', blurb: 'Components and state.', prerequisites: ['js_basics'], subtopics: ['JSX', 'Hooks', 'Props'] },
      { id: 'next', title: 'Next.js', blurb: 'The React framework.', prerequisites: ['react'], subtopics: ['App Router', 'SSR', 'Routing'] },
    ],
  },
];

export function getCourse(key: CourseKey | null | undefined): Course | undefined {
  if (!key) return undefined;
  return COURSES.find((c) => c.key === key);
}
