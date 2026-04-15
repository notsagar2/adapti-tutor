// Coding Arena: Gemini-powered problem generation + code evaluation.
//
// Why Gemini as the "compiler": building a secure sandboxed RCE pipeline
// (Docker-per-request) is weeks of work. Gemini can statically trace code
// against test cases, judge complexity, and give TA-level feedback in one
// JSON call. The constraint is strict prompting so the model reasons
// deterministically and never hallucinates a verdict.

import { GoogleGenerativeAI } from '@google/generative-ai';
import { getCurriculum, getComplexityLens, Level } from '../config/curriculum';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const problemModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    temperature: 0.7,
    // 4096 is needed — a full problem statement + 4 test cases + starter code
    // routinely exceeds 2048 and gets truncated mid-string, which breaks JSON.
    maxOutputTokens: 4096,
    responseMimeType: 'application/json',
  },
});

const evalModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    // Low temperature — we want deterministic tracing, not creative judgment.
    temperature: 0.2,
    maxOutputTokens: 4096,
    responseMimeType: 'application/json',
  },
});

export interface CodingProblem {
  questionText: string;        // full problem statement, markdown allowed
  starterCode: string;         // function signature + TODO
  language: string;            // 'python' | 'javascript'
  testCases: { input: string; expected: string }[];
  constraints: string;
  hint: string;
  difficulty: 'easy' | 'medium' | 'hard';
  expectedComplexity: string;  // e.g. 'O(n)'
  targetedWeakArea: string;
}

export interface TestCaseResult {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export type CodingVerdict =
  | 'accepted'          // correct + efficient
  | 'inefficient'       // correct but above expected complexity → triggers Socratic optimization chat
  | 'partial'           // passes some test cases
  | 'wrong'             // fails most/all test cases
  | 'error';            // syntax / runtime error in static trace

export interface CodingEvaluation {
  verdict: CodingVerdict;
  passedCount: number;
  totalCount: number;
  testCaseResults: TestCaseResult[];
  detectedComplexity: string;  // e.g. 'O(n^2)'
  complexityMatchesExpected: boolean;
  conceptualGap: string | null; // short label when wrong, null when accepted
  feedback: string;             // 2-3 sentence TA-style feedback
  nextStepSuggestion: string;   // what the student should try next
  triggerSocraticChat: boolean; // true when verdict === 'inefficient' OR conceptualGap is set
}

const safeParseJson = (text: string): any => {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidates: string[] = [text.trim()];
  if (fenced) candidates.unshift(fenced[1].trim());
  const objStart = text.indexOf('{');
  const objEnd = text.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1) candidates.push(text.slice(objStart, objEnd + 1));
  for (const raw of candidates) {
    try {
      return JSON.parse(raw);
    } catch {}
  }
  throw new Error('Failed to parse Gemini coding response');
};

const DEFAULT_LANGUAGE = 'python';

export const generateCodingProblem = async (
  topic: string,
  level: Level = 'beginner',
  courseKey: string | undefined = undefined,
  language: string = DEFAULT_LANGUAGE
): Promise<CodingProblem> => {
  const curriculum = getCurriculum(courseKey);
  const lens = getComplexityLens(courseKey, level);
  const courseLine = curriculum ? `Course: ${curriculum.title}.` : '';
  const lensLine = lens ? `Complexity lens for this level: ${lens}` : '';

  const prompt = `You are Adapti's problem setter, producing a single coding problem calibrated for a ${level}-level student in B.Tech CSE.

${courseLine}
${lensLine}

Topic focus: "${topic}"
Language: ${language}

Generate a ${level}-appropriate coding problem. Calibration rules:
- beginner: single-pass array/string tasks, O(n) or easier, no recursion traps. Example topics: "find the maximum", "reverse a string", "count vowels".
- intermediate: two-pointer / sliding window / hash map, O(n) or O(n log n) expected.
- advanced: recursion, DP, graph traversal, or greedy — with explicit asymptotic expectations.

Return ONLY a raw JSON object (no markdown fences) with this exact shape:
{
  "questionText": "full problem statement in markdown. Include: one-paragraph description, 'Example:' section with input/output, and 'Constraints:' section.",
  "starterCode": "complete ${language} function signature with a TODO comment in the body. No solution.",
  "language": "${language}",
  "testCases": [
    { "input": "stringified args, e.g. '[1,2,3]' or 'hello'", "expected": "stringified expected return value" }
  ],
  "constraints": "one-line constraint summary (n <= 1e5, etc.)",
  "hint": "one Socratic nudge — a guiding question, not a spoiler",
  "difficulty": "easy" | "medium" | "hard",
  "expectedComplexity": "Big-O notation, e.g. 'O(n)'",
  "targetedWeakArea": "${topic}"
}

Produce exactly 4 test cases covering: (1) a basic case, (2) an edge case (empty / single element), (3) a medium case, (4) a stress case near the upper constraint.`;

  let parsed: any;
  try {
    const result = await problemModel.generateContent(prompt);
    const raw = result.response.text();
    try {
      parsed = safeParseJson(raw);
    } catch (parseErr) {
      console.error('[codingArena] problem JSON parse failed. Raw:', raw.slice(0, 500));
      throw parseErr;
    }
  } catch (err: any) {
    console.error('[codingArena] generateCodingProblem failed:', err?.message || err);
    throw err;
  }

  return {
    questionText: parsed.questionText || 'Solve the problem.',
    starterCode: parsed.starterCode || '',
    language: parsed.language || language,
    testCases: Array.isArray(parsed.testCases) ? parsed.testCases.slice(0, 6) : [],
    constraints: parsed.constraints || '',
    hint: parsed.hint || '',
    difficulty: parsed.difficulty || 'medium',
    expectedComplexity: parsed.expectedComplexity || 'O(n)',
    targetedWeakArea: parsed.targetedWeakArea || topic,
  };
};

export const evaluateCodingSubmission = async (
  problem: {
    questionText: string;
    language: string;
    testCases: { input: string; expected: string }[];
    expectedComplexity: string;
    targetedWeakArea?: string;
  },
  userCode: string
): Promise<CodingEvaluation> => {
  const testCasesBlock = problem.testCases
    .map((t, i) => `  ${i + 1}. input=${t.input} expected=${t.expected}`)
    .join('\n');

  const prompt = `You are Adapti's code evaluator — a strict, senior TA. Your job is to STATICALLY TRACE the student's ${problem.language} code against each test case, one input at a time, and produce a deterministic verdict.

###PROBLEM###
${problem.questionText}

###TEST CASES###
${testCasesBlock}

###EXPECTED COMPLEXITY###
${problem.expectedComplexity}

###STUDENT CODE###
\`\`\`${problem.language}
${userCode}
\`\`\`

###EVALUATION PROTOCOL###
1. Mentally execute the code on EACH test case input. Write the actual return value you computed.
2. A test case passes only when actual equals expected (compare after trimming and lowercasing strings; compare numerically for numbers).
3. Detect the code's time complexity from its loop / recursion structure. Be honest — do not downgrade to match expected.
4. If the code is syntactically broken, verdict is "error" and passedCount = 0.
5. Verdict rules (apply in order):
   - If syntax/runtime error → "error".
   - If passedCount === 0 → "wrong".
   - If passedCount < totalCount and > 0 → "partial".
   - If all passed AND detected complexity is worse than expected → "inefficient".
   - If all passed AND complexity meets/beats expected → "accepted".
6. Only set conceptualGap when verdict is wrong/partial/inefficient — a 3-6 word label naming the SPECIFIC gap (e.g. "nested loop where hash map fits", "off-by-one on window end", "missing base case in recursion"). Null otherwise.
7. triggerSocraticChat = true when verdict is "inefficient", "wrong", or "partial". false when "accepted" or "error".

Return ONLY a raw JSON object (no fences):
{
  "verdict": "accepted" | "inefficient" | "partial" | "wrong" | "error",
  "passedCount": number,
  "totalCount": number,
  "testCaseResults": [
    { "input": "...", "expected": "...", "actual": "what you traced", "passed": boolean }
  ],
  "detectedComplexity": "Big-O, e.g. 'O(n^2)'",
  "complexityMatchesExpected": boolean,
  "conceptualGap": "3-6 word label" | null,
  "feedback": "2-3 sentence TA-style feedback, specific to the code",
  "nextStepSuggestion": "one concrete next action, e.g. 'try a hash map instead of two nested loops'",
  "triggerSocraticChat": boolean
}`;

  let parsed: any;
  try {
    const result = await evalModel.generateContent(prompt);
    const raw = result.response.text();
    try {
      parsed = safeParseJson(raw);
    } catch (parseErr) {
      console.error('[codingArena] evaluation JSON parse failed. Raw:', raw.slice(0, 500));
      throw parseErr;
    }
  } catch (err: any) {
    console.error('[codingArena] evaluateCodingSubmission failed:', err?.message || err);
    throw err;
  }

  const totalCount =
    typeof parsed.totalCount === 'number' ? parsed.totalCount : problem.testCases.length;
  const passedCount = Math.max(0, Math.min(totalCount, Number(parsed.passedCount) || 0));
  const verdict: CodingVerdict =
    parsed.verdict && ['accepted', 'inefficient', 'partial', 'wrong', 'error'].includes(parsed.verdict)
      ? parsed.verdict
      : 'wrong';

  return {
    verdict,
    passedCount,
    totalCount,
    testCaseResults: Array.isArray(parsed.testCaseResults) ? parsed.testCaseResults : [],
    detectedComplexity: parsed.detectedComplexity || 'unknown',
    complexityMatchesExpected: !!parsed.complexityMatchesExpected,
    conceptualGap:
      typeof parsed.conceptualGap === 'string' && parsed.conceptualGap.trim()
        ? parsed.conceptualGap.trim().slice(0, 80)
        : null,
    feedback: parsed.feedback || '',
    nextStepSuggestion: parsed.nextStepSuggestion || '',
    triggerSocraticChat:
      typeof parsed.triggerSocraticChat === 'boolean'
        ? parsed.triggerSocraticChat
        : verdict === 'inefficient' || verdict === 'wrong' || verdict === 'partial',
  };
};
