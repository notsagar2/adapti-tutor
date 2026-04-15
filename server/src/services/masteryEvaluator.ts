// Mastery evaluator: scores a student's free-text answer against a topic's
// verification rubric using Gemini Flash. Returns 0..100 + coaching feedback.
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ITopic } from '../models/Topic';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const evalModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    temperature: 0.3,
    maxOutputTokens: 1024,
    responseMimeType: 'application/json',
  },
});

export interface MasteryResult {
  score: number;
  verdict: 'completed' | 'active' | 'remediation';
  feedback: string;
  missedConcepts: string[];
}

const extractJsonObject = (text: string): any => {
  const objStart = text.indexOf('{');
  const objEnd = text.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    try {
      return JSON.parse(text.slice(objStart, objEnd + 1));
    } catch {
      /* fall through */
    }
  }
  try {
    return JSON.parse(text.trim());
  } catch {
    throw new Error('Failed to parse mastery evaluation');
  }
};

export const evaluateMastery = async (
  topic: ITopic,
  userAnswer: string
): Promise<MasteryResult> => {
  const verification = topic.content?.verification;
  const question = verification?.prompt || `Explain ${topic.title} in your own words.`;
  const rubric = verification?.rubric || 'A strong answer names the core idea and at least one concrete characteristic or example.';

  const prompt = `You are grading a university student's short-answer response.

Topic: "${topic.title}"
Question asked: "${question}"
Rubric for a strong answer: ${rubric}

Student's answer:
"""
${userAnswer.trim().slice(0, 2000)}
"""

Score the answer from 0 to 100 based on conceptual correctness, completeness, and clarity. Be generous when the core idea is right even if phrasing is informal. Penalize confusion between related concepts.

Return ONLY a JSON object:
{
  "score": <integer 0-100>,
  "feedback": "One short paragraph addressed to the student. Encouraging but honest. If weak, end with a Socratic nudge pointing toward the missing idea — never give the answer.",
  "missedConcepts": ["concept1", "concept2"]
}`;

  const result = await evalModel.generateContent(prompt);
  const raw = result.response.text();

  let parsed: any;
  try {
    parsed = extractJsonObject(raw);
  } catch (err) {
    console.error('Mastery Gemini raw output:', raw.slice(0, 500));
    throw err;
  }

  const score = Math.max(0, Math.min(100, Number(parsed.score) || 0));
  const verdict: MasteryResult['verdict'] =
    score >= 85 ? 'completed' : score < 60 ? 'remediation' : 'active';

  return {
    score,
    verdict,
    feedback: parsed.feedback || '',
    missedConcepts: Array.isArray(parsed.missedConcepts) ? parsed.missedConcepts : [],
  };
};
