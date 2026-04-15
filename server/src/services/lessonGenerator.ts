// Lesson generator: asks Gemini 2.5 Pro for structured JSON lesson content.
// The model MUST return JSON matching ILessonContent so the frontend renderer
// can map modules directly to React components.
import { GoogleGenerativeAI } from '@google/generative-ai';
import Topic, { ITopic, ILessonContent } from '../models/Topic';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const lessonModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-pro',
  generationConfig: {
    temperature: 0.6,
    topP: 0.9,
    maxOutputTokens: 6144,
    responseMimeType: 'application/json',
  },
});

const extractJsonObject = (text: string): any => {
  const candidates: string[] = [];
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) candidates.push(fenced[1].trim());
  const objStart = text.indexOf('{');
  const objEnd = text.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    candidates.push(text.slice(objStart, objEnd + 1));
  }
  candidates.push(text.trim());

  for (const raw of candidates) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Failed to parse Gemini lesson response');
};

const buildLessonPrompt = (topic: ITopic): string => `You are Adapti, an adaptive AI mentor generating a structured lesson for a university-level engineering student.

Topic: "${topic.title}"
Course context: ${topic.courseId}
Summary: ${topic.summary || '(none)'}
Difficulty: ${topic.difficulty}
Estimated time: ${topic.estTime}
Prerequisites: ${topic.prerequisites.join(', ') || 'none'}

Return ONLY a valid JSON object matching this exact schema:

{
  "topicMetadata": {
    "difficulty": "${topic.difficulty}",
    "estTime": "${topic.estTime}"
  },
  "intro": "1–2 sentences setting the stage. Plain text, no markdown.",
  "modules": [
    {
      "type": "concept",
      "header": "Key Characteristics",
      "body": "Short paragraph explaining the core idea.",
      "bullets": ["Bullet 1 (bold term first, then explanation)", "Bullet 2", "Bullet 3"],
      "tone": "info"
    },
    {
      "type": "syntax",
      "header": "Syntax",
      "language": "javascript",
      "code": "const name = [item1, item2, ...];"
    },
    {
      "type": "comparison",
      "header": "Without vs With",
      "beforeLabel": "Without ${topic.title}",
      "afterLabel": "With ${topic.title}",
      "before": "code snippet A",
      "after": "code snippet B"
    },
    {
      "type": "note",
      "tone": "warn",
      "body": "One practical tip, pitfall, or common-practice note."
    }
  ],
  "verification": {
    "type": "conversational_nudge",
    "prompt": "A specific question asking the student to explain a core idea of ${topic.title} in their own words. Avoid yes/no.",
    "rubric": "Short rubric describing what a strong answer mentions — the key 2–4 concepts."
  }
}

Rules:
- Produce 4 to 6 modules total. Include at least one "concept", one "syntax", and one "note".
- Use "comparison" only when a before/after framing genuinely helps.
- All "code" fields must be runnable, minimal, and idiomatic for the language.
- No markdown formatting inside string fields. No triple backticks.
- Keep every string under 500 characters.
- Tone should feel like a patient mentor, not a textbook.

Return the JSON object only. No prose, no fences.`;

export const generateLessonContent = async (topic: ITopic): Promise<ILessonContent> => {
  const prompt = buildLessonPrompt(topic);
  const result = await lessonModel.generateContent(prompt);
  const raw = result.response.text();

  let parsed: any;
  try {
    parsed = extractJsonObject(raw);
  } catch (err) {
    console.error('Lesson Gemini raw output:', raw.slice(0, 500));
    throw err;
  }

  const content: ILessonContent = {
    topicMetadata: {
      difficulty: parsed.topicMetadata?.difficulty || topic.difficulty,
      estTime: parsed.topicMetadata?.estTime || topic.estTime,
    },
    intro: parsed.intro || '',
    modules: Array.isArray(parsed.modules) ? parsed.modules : [],
    verification: {
      type: 'conversational_nudge',
      prompt: parsed.verification?.prompt || `Explain ${topic.title} in your own words.`,
      rubric: parsed.verification?.rubric || '',
    },
    generatedAt: new Date(),
  };

  return content;
};

export const ensureLessonContent = async (topic: ITopic): Promise<ITopic> => {
  if (topic.content && Array.isArray(topic.content.modules) && topic.content.modules.length > 0) {
    return topic;
  }
  const content = await generateLessonContent(topic);
  topic.content = content;
  await Topic.updateOne({ _id: topic._id }, { $set: { content } });
  return topic;
};
