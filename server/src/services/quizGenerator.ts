// Quiz generator: builds quizzes from weak areas or a topic via Gemini.
import { GoogleGenerativeAI } from '@google/generative-ai';
import { IStudentProfile } from '../models/StudentProfile';
import { getCurriculum, getCurriculumTopics, getComplexityLens, isTopicUnlocked, Level } from '../config/curriculum';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const quizModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 4096,
    responseMimeType: 'application/json',
  },
});

const qaModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    temperature: 0.8,
    maxOutputTokens: 1024,
    responseMimeType: 'application/json',
  },
});

export interface GeneratedQuestion {
  questionText: string;
  questionType: 'mcq' | 'short_answer' | 'true_false';
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  targetedWeakArea?: string;
  hint?: string;
}

const extractJsonArray = (text: string): any[] => {
  const candidates: string[] = [];
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) candidates.push(fenced[1].trim());
  const arrStart = text.indexOf('[');
  const arrEnd = text.lastIndexOf(']');
  if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
    candidates.push(text.slice(arrStart, arrEnd + 1));
  }
  const objStart = text.indexOf('{');
  const objEnd = text.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    candidates.push(text.slice(objStart, objEnd + 1));
  }
  candidates.push(text.trim());

  for (const raw of candidates) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && Array.isArray(parsed.questions)) return parsed.questions;
      if (parsed && Array.isArray(parsed.quiz)) return parsed.quiz;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Failed to parse Gemini quiz response');
};

export interface QuizGenOptions {
  proficiencyLevel?: 'beginner' | 'intermediate' | 'advanced';
  avgMastery?: number;           // 0..1 over all mastered topics
  mistakePatterns?: string[];    // concrete mistake strings from the student's weakAreas
  courseKey?: string;            // scopes topic selection + prompt context
}

// Decide the difficulty mix based on proficiency + prior performance.
// Never 5 "hard" in a row for a beginner, never 5 "easy" for a confident advanced student.
const difficultyMix = (opts: QuizGenOptions, count: number): string => {
  const level = opts.proficiencyLevel || 'beginner';
  const avg = opts.avgMastery ?? 0;

  // default: beginner skewed easy
  let easy = 3, medium = 2, hard = 0;
  if (level === 'intermediate' || avg >= 0.5) {
    easy = 2; medium = 2; hard = 1;
  }
  if (level === 'advanced' || avg >= 0.75) {
    easy = 1; medium = 2; hard = 2;
  }

  // Scale to requested count if not 5
  const total = easy + medium + hard;
  if (total !== count) {
    const scale = count / total;
    easy = Math.round(easy * scale);
    medium = Math.round(medium * scale);
    hard = Math.max(0, count - easy - medium);
  }
  return `${easy} easy, ${medium} medium, ${hard} hard`;
};

export const generateQuizQuestions = async (
  topics: string[],
  count: number = 5,
  opts: QuizGenOptions = {}
): Promise<GeneratedQuestion[]> => {
  const topicList = topics.length > 0 ? topics.join(', ') : 'general foundations';
  const mix = difficultyMix(opts, count);
  const patternHint = (opts.mistakePatterns || []).length
    ? `\n\nThe student has specifically struggled with these mistake patterns — design questions that directly target them:\n- ${(opts.mistakePatterns || []).slice(0, 5).join('\n- ')}`
    : '';

  const level = (opts.proficiencyLevel || 'beginner') as Level;
  const curriculum = getCurriculum(opts.courseKey);
  const courseLine = curriculum
    ? `This quiz is for a student enrolled in ${curriculum.title} (${curriculum.tier}).`
    : '';
  const lensLine = getComplexityLens(opts.courseKey, level)
    ? `Complexity lens for this level: ${getComplexityLens(opts.courseKey, level)}`
    : '';

  const prompt = `You are Adapti, a tutor generating a quiz calibrated to a ${level}-level student (average mastery ${Math.round((opts.avgMastery ?? 0) * 100)}%).
${courseLine}
${lensLine}

Create exactly ${count} multiple-choice questions covering these topics: ${topicList}.
Every question MUST stay inside the enrolled course and MUST match the complexity lens above — same topic, different depth per level. A beginner array question asks "what is an index", an advanced array question asks about cache locality / amortized cost.
Difficulty mix: ${mix}. Mark each question's difficulty accurately.${patternHint}

Return ONLY a valid JSON array. Each item MUST match:
{
  "questionText": "string",
  "questionType": "mcq",
  "options": ["A", "B", "C", "D"],
  "correctAnswer": "one of the options (exact string match)",
  "explanation": "why the answer is correct — include a Socratic nudge that points to the concept without spoiling the answer on its own",
  "difficulty": "easy" | "medium" | "hard",
  "targetedWeakArea": "topic name from the list above",
  "hint": "short Socratic hint — a guiding question, not the answer"
}

No prose, no markdown fences, just the raw JSON array.`;

  const result = await quizModel.generateContent(prompt);
  const raw = result.response.text();
  let parsed: GeneratedQuestion[];
  try {
    parsed = extractJsonArray(raw) as GeneratedQuestion[];
  } catch (err) {
    console.error('Quiz Gemini raw output:', raw.slice(0, 500));
    throw err;
  }

  return parsed.map((q) => ({
    questionText: q.questionText,
    questionType: 'mcq',
    options: q.options || [],
    correctAnswer: q.correctAnswer,
    explanation: q.explanation || '',
    difficulty: q.difficulty || 'medium',
    targetedWeakArea: q.targetedWeakArea,
    hint: q.hint,
  }));
};

// ===== Q&A (Socratic Interview) Mode =====

export interface QATurn {
  question: string;
  answer: string;
  aiScore?: number;
  aiFeedback?: string;
}

export interface GeneratedQAQuestion {
  questionText: string;
  difficulty: 'easy' | 'medium' | 'hard';
  targetedWeakArea?: string;
  hint?: string;
}

export interface QAEvaluation {
  aiScore: number;       // 0-100
  aiFeedback: string;    // short interviewer-style feedback
  isCorrect: boolean;    // score >= 70
  modelAnswer: string;   // what a strong answer looks like
}

const safeParseJson = (text: string): any => {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidates = [text.trim()];
  if (fenced) candidates.unshift(fenced[1].trim());
  const objStart = text.indexOf('{');
  const objEnd = text.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1) candidates.push(text.slice(objStart, objEnd + 1));
  for (const raw of candidates) {
    try {
      return JSON.parse(raw);
    } catch { }
  }
  throw new Error('Failed to parse Gemini Q&A response');
};

export const generateQAQuestion = async (
  topic: string,
  previousTurns: QATurn[] = [],
  opts: QuizGenOptions = {}
): Promise<GeneratedQAQuestion> => {
  const level = opts.proficiencyLevel || 'beginner';
  const history = previousTurns
    .map(
      (t, i) =>
        `Turn ${i + 1}:\n  Q: ${t.question}\n  A: ${t.answer}\n  Score: ${t.aiScore ?? '?'}/100`
    )
    .join('\n');

  const adaptHint = previousTurns.length === 0
    ? 'Open with a foundational "explain your understanding" question.'
    : `Based on prior answers, ${(previousTurns[previousTurns.length - 1].aiScore ?? 0) >= 70
      ? 'probe deeper — go one layer more abstract or introduce an edge case'
      : 'step back — ask a simpler question that isolates the concept they are missing'
    }.`;

  const prompt = `You are Adapti, a senior Socratic interviewer running a ${level}-level conceptual interview on: "${topic}".

${history ? `Previous turns:\n${history}\n` : ''}
${adaptHint}

Generate ONE open-ended conceptual question. It must require reasoning, not recall. Do not ask for code. Do not repeat earlier questions.

Return ONLY raw JSON (no fences):
{
  "questionText": "the question",
  "difficulty": "easy" | "medium" | "hard",
  "targetedWeakArea": "${topic}",
  "hint": "a Socratic nudge, a guiding question — not the answer"
}`;

  const result = await qaModel.generateContent(prompt);
  const parsed = safeParseJson(result.response.text());
  return {
    questionText: parsed.questionText || 'Explain your current understanding of this topic.',
    difficulty: parsed.difficulty || 'medium',
    targetedWeakArea: parsed.targetedWeakArea || topic,
    hint: parsed.hint,
  };
};

export const evaluateQAResponse = async (
  question: string,
  userAnswer: string,
  topic: string
): Promise<QAEvaluation> => {
  const prompt = `You are Adapti, a senior interviewer evaluating a student's conceptual answer on "${topic}".

Question: ${question}
Student's answer: ${userAnswer || '(empty)'}

Grade the answer on conceptual correctness, reasoning depth, and clarity. Be fair but rigorous — a senior engineer should pass, a confused beginner should not. An empty or off-topic answer gets < 20.

Return ONLY raw JSON (no fences):
{
  "aiScore": number,          // 0-100
  "aiFeedback": "2-3 sentence interviewer feedback, specific and actionable. Celebrate what's right, name what's missing.",
  "modelAnswer": "1-2 sentence sketch of what a strong answer looks like"
}`;

  const result = await qaModel.generateContent(prompt);
  const parsed = safeParseJson(result.response.text());
  const aiScore = Math.max(0, Math.min(100, Number(parsed.aiScore) || 0));
  return {
    aiScore,
    aiFeedback: parsed.aiFeedback || 'No feedback generated.',
    modelAnswer: parsed.modelAnswer || '',
    isCorrect: aiScore >= 70,
  };
};

// Conceptual-gap extraction: turns a batch of wrong MCQ answers into short
// 3-6 word concept labels ("off-by-one on sliding window", "forgot base case")
// so weakAreas.mistakePatterns becomes meaningful instead of a dump of raw
// question text. Called from submitQuiz in a background task.
export interface WrongAnswerForGap {
  topic: string;
  questionText: string;
  correctAnswer: string;
  userAnswer: string;
  difficulty: string;
}

export interface ConceptualGap {
  topic: string;
  gap: string;          // 3-6 word concept label
  difficulty: string;
}

export const extractConceptualGaps = async (
  wrongs: WrongAnswerForGap[]
): Promise<ConceptualGap[]> => {
  if (wrongs.length === 0) return [];
  const items = wrongs
    .map(
      (w, i) =>
        `${i + 1}. topic="${w.topic}" difficulty="${w.difficulty}"
   Q: ${w.questionText}
   correct: ${w.correctAnswer}
   student: ${w.userAnswer || '(blank)'}`
    )
    .join('\n');

  const prompt = `You are Adapti's diagnostic engine. For each wrong-answer item below, output a 3-6 word conceptual gap label — the specific misconception or missing piece of knowledge that caused the mistake. Do NOT repeat the question text. Be concrete ("confused mutable vs immutable", "missed base case", "off-by-one on window end").

${items}

Return ONLY raw JSON matching:
{ "gaps": [ { "topic": "...", "gap": "3-6 word label", "difficulty": "easy|medium|hard" } ] }
One entry per numbered item, in order.`;

  try {
    const result = await qaModel.generateContent(prompt);
    const parsed = safeParseJson(result.response.text());
    const arr = Array.isArray(parsed?.gaps) ? parsed.gaps : [];
    return arr
      .filter((g: any) => g && typeof g.gap === 'string' && g.gap.trim())
      .map((g: any, i: number) => ({
        topic: g.topic || wrongs[i]?.topic || 'unknown',
        gap: String(g.gap).trim().slice(0, 80),
        difficulty: g.difficulty || wrongs[i]?.difficulty || 'medium',
      }));
  } catch {
    return [];
  }
};

export const generateQuizFromWeakAreas = async (profile: IStudentProfile) => {
  const level = (profile.proficiencyLevel || 'beginner') as Level;
  // Scope weak areas to the enrolled course's level-appropriate topic pool
  // so a DSA-advanced student isn't drilled on calculus they once stumbled on.
  const scopedPool = getCurriculumTopics(profile.courseKey as any, level);
  const scopedPoolLower = scopedPool.map((t) => t.toLowerCase());
  const matchesCourse = (topic: string) => {
    if (!profile.courseKey) return true; // no course → allow all
    const t = topic.toLowerCase();
    return scopedPoolLower.some((p) => t.includes(p) || p.includes(t));
  };

  // Knowledge-graph gate: don't drill on a weak area whose prerequisites
  // aren't mastered yet — fix the upstream gap first, or the student will
  // keep falling into the same hole.
  let topics = profile.weakAreas
    .filter((w) => matchesCourse(w.topic))
    .filter((w) => isTopicUnlocked(profile.courseKey as any, w.topic, profile.topicsMastered as any))
    .slice(0, 5)
    .map((w) => w.topic);

  // Fallback: no in-scope, unlocked weak areas → seed from the curriculum,
  // also respecting the knowledge graph so beginners don't get graph questions.
  if (topics.length === 0) {
    topics = scopedPool
      .filter((t) => isTopicUnlocked(profile.courseKey as any, t, profile.topicsMastered as any))
      .slice(0, 5);
  }
  if (topics.length === 0) topics.push('general review');

  const avgMastery =
    profile.topicsMastered.length > 0
      ? profile.topicsMastered.reduce((s, t) => s + (t.masteryLevel || 0), 0) /
      profile.topicsMastered.length
      : 0;

  const mistakePatterns = profile.weakAreas
    .flatMap((w) => w.mistakePatterns || [])
    .filter(Boolean)
    .slice(0, 5);

  return generateQuizQuestions(topics, 5, {
    proficiencyLevel: profile.proficiencyLevel,
    avgMastery,
    mistakePatterns,
    courseKey: profile.courseKey,
  });
};
