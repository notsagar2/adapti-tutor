import type { QuizQuestion } from '@/store/useStudentStore';
import type { Topic } from '@/lib/courseData';

function uid() {
  return 'q_' + Math.random().toString(36).slice(2, 9);
}

const QUESTION_BANK: Record<string, QuizQuestion[]> = {
  arrays: [
    {
      id: '', topicId: 'arrays', difficulty: 'easy',
      prompt: 'What is the time complexity of accessing an element by index in an array?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 0,
      hint: 'Think about whether the computer has to "look" for the element.',
      explanation: 'Arrays store elements in contiguous memory, so index-based access is a direct address calculation — constant time.',
    },
    {
      id: '', topicId: 'arrays', difficulty: 'medium',
      prompt: 'Which technique is best suited for finding the longest substring without repeating characters?',
      options: ['Sliding window', 'Binary search', 'DFS', 'Kadane\'s algorithm'],
      correctIndex: 0,
      hint: 'Think of a window that shrinks or grows as you scan.',
      explanation: 'Sliding window maintains a dynamic range and adjusts it as duplicates appear — perfect for this problem.',
    },
  ],
  recursion: [
    {
      id: '', topicId: 'recursion', difficulty: 'easy',
      prompt: 'What happens if a recursive function has no base case?',
      options: ['It runs faster', 'It causes a stack overflow', 'It returns 0', 'Nothing special'],
      correctIndex: 1,
      hint: 'Recursive calls pile up somewhere — where?',
      explanation: 'Without a base case, the function calls itself endlessly, filling the call stack until it overflows.',
    },
    {
      id: '', topicId: 'recursion', difficulty: 'medium',
      prompt: 'In the recursive definition of factorial, what is the base case?',
      options: ['n = 0 or n = 1', 'n = 10', 'n = -1', 'There is no base case'],
      correctIndex: 0,
      hint: 'Factorial of 0 and 1 are both defined directly.',
      explanation: '0! = 1 and 1! = 1 are defined directly, stopping the recursion.',
    },
  ],
  trees: [
    {
      id: '', topicId: 'trees', difficulty: 'easy',
      prompt: 'Which traversal visits root → left → right?',
      options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
      correctIndex: 0,
      hint: 'The name of the traversal tells you when the root is visited.',
      explanation: 'Pre-order visits the root first, then left subtree, then right subtree.',
    },
  ],
  limits: [
    {
      id: '', topicId: 'limits', difficulty: 'easy',
      prompt: 'The limit of f(x) as x approaches a exists only if...',
      options: [
        'f(a) is defined',
        'Left and right limits are equal',
        'f is continuous everywhere',
        'f is a polynomial',
      ],
      correctIndex: 1,
      hint: 'Approach from both sides.',
      explanation: 'A two-sided limit exists only when both one-sided limits agree, regardless of f(a).',
    },
  ],
  derivatives: [
    {
      id: '', topicId: 'derivatives', difficulty: 'easy',
      prompt: 'The derivative of x² is:',
      options: ['x', '2x', 'x²/2', '2'],
      correctIndex: 1,
      hint: 'Power rule: bring the exponent down, reduce it by one.',
      explanation: 'By the power rule, d/dx[x^n] = n·x^(n-1), so d/dx[x²] = 2x.',
    },
    {
      id: '', topicId: 'derivatives', difficulty: 'medium',
      prompt: 'Which rule is used to differentiate (sin(x))²?',
      options: ['Power rule only', 'Chain rule', 'Product rule', 'Quotient rule'],
      correctIndex: 1,
      hint: 'It\'s a function inside another function.',
      explanation: 'The chain rule handles compositions: d/dx[(sin x)²] = 2 sin(x)·cos(x).',
    },
  ],
  kinematics: [
    {
      id: '', topicId: 'kinematics', difficulty: 'easy',
      prompt: 'Which quantity is the rate of change of velocity?',
      options: ['Displacement', 'Speed', 'Acceleration', 'Force'],
      correctIndex: 2,
      hint: 'Velocity changing over time has a special name.',
      explanation: 'Acceleration is defined as the time derivative of velocity.',
    },
  ],
  newton: [
    {
      id: '', topicId: 'newton', difficulty: 'easy',
      prompt: "Newton's second law states:",
      options: ['F = ma', 'E = mc²', 'v = u + at', 'p = mv'],
      correctIndex: 0,
      hint: 'It connects force, mass, and acceleration.',
      explanation: 'Force equals mass times acceleration — the workhorse of mechanics.',
    },
  ],
  react: [
    {
      id: '', topicId: 'react', difficulty: 'easy',
      prompt: 'Which hook lets you run code after a component renders?',
      options: ['useState', 'useEffect', 'useMemo', 'useRef'],
      correctIndex: 1,
      hint: 'The hook name literally describes side *effects*.',
      explanation: 'useEffect runs after render and is the primary way to handle side effects in React.',
    },
  ],
};

export function generateQuiz(topic: Topic, count = 3): QuizQuestion[] {
  const pool = QUESTION_BANK[topic.id] || [];
  const generic: QuizQuestion[] = pool.length === 0 ? buildGeneric(topic, count) : [];
  const picks = [...pool, ...generic].slice(0, count).map((q) => ({ ...q, id: uid() }));
  while (picks.length < count) {
    picks.push({ ...buildGeneric(topic, 1)[0], id: uid() });
  }
  return picks;
}

function buildGeneric(topic: Topic, count: number): QuizQuestion[] {
  const sub = topic.subtopics[0] || topic.title;
  return Array.from({ length: count }).map((_, i) => ({
    id: '',
    topicId: topic.id,
    difficulty: (i === 0 ? 'easy' : 'medium') as 'easy' | 'medium',
    prompt: `Which statement best describes ${sub}?`,
    options: [
      `A foundational idea within ${topic.title}.`,
      `Unrelated to ${topic.title}.`,
      `Only appears in advanced work.`,
      `A common misconception about ${topic.title}.`,
    ],
    correctIndex: 0,
    hint: `Think about why ${sub} shows up early when learning ${topic.title}.`,
    explanation: `${sub} is a core building block of ${topic.title}. Mastering it unlocks the rest of the topic.`,
  }));
}
