// Adaptive engine: selects pedagogy style and maintains the student profile.
import { IStudentProfile } from '../models/StudentProfile';
import { IConversation, IMessage } from '../models/Conversation';
import { PedagogyStyle } from './geminiService';

type StyleKey = 'step_by_step' | 'analogy_based' | 'visual_hint';

export const selectPedagogyStyle = (
  studentProfile: IStudentProfile,
  recentMessages: IMessage[]
): StyleKey => {
  if (studentProfile.preferredStyle !== 'auto') {
    return studentProfile.preferredStyle as StyleKey;
  }

  const effectiveness: Record<StyleKey, number> = {
    step_by_step: 0.5,
    analogy_based: 0.5,
    visual_hint: 0.5,
  };

  for (const style of ['step_by_step', 'analogy_based', 'visual_hint'] as StyleKey[]) {
    const data = studentProfile.styleEffectiveness[style];
    if (data && data.attempts > 0) {
      effectiveness[style] = data.successes / data.attempts;
    }
  }

  if (studentProfile.frustrationCount >= 3) {
    effectiveness.analogy_based *= 1.3;
  }

  if (studentProfile.currentMood === 'confused') {
    effectiveness.step_by_step *= 1.2;
  }

  const recentText = recentMessages.slice(-3).map((m) => m.content).join(' ').toLowerCase();
  if (recentText.includes('show me') || recentText.includes('picture') || recentText.includes('diagram')) {
    effectiveness.visual_hint *= 1.5;
  }

  return (Object.entries(effectiveness).sort(([, a], [, b]) => b - a)[0][0]) as StyleKey;
};

// ─────────────────────────────────────────────────────────────────────────────
// Style Switcher (Goal 2): memory-aware, mistake-pattern driven.
//
// Priority order:
//  1. Explicit student preference (non-auto) wins.
//  2. Repeated mistake pattern in THIS session → step down to a simpler style.
//  3. Low average mastery (<0.35) → step_by_step foundations.
//  4. Student explicitly asked for visuals in recent messages → visual_hint.
//  5. High frustration or confused mood → analogy_based.
//  6. Otherwise: highest historical effectiveness wins.
//
// "Simpler style" progression (when the current style isn't landing):
//    step_by_step → analogy_based → visual_hint
// ─────────────────────────────────────────────────────────────────────────────

const STYLE_ORDER: StyleKey[] = ['step_by_step', 'analogy_based', 'visual_hint'];

const simplerStyle = (current: StyleKey | null): StyleKey => {
  if (!current) return 'analogy_based';
  const idx = STYLE_ORDER.indexOf(current);
  // wrap to analogy as the universal fallback for struggling students
  return STYLE_ORDER[Math.min(idx + 1, STYLE_ORDER.length - 1)] || 'analogy_based';
};

const avgMastery = (profile: IStudentProfile): number => {
  if (!profile.topicsMastered.length) return 0;
  const total = profile.topicsMastered.reduce((s, t) => s + (t.masteryLevel || 0), 0);
  return total / profile.topicsMastered.length;
};

// "Repeats" here means: the student has made multiple mistakes in THIS session.
// We don't require the exact same pattern string (Gemini phrases each one differently);
// two or more mistakes of any kind in one session is enough to step the style down.
const countRepeatedMistakesInSession = (conversation: IConversation): number => {
  const total = (conversation.mistakesIdentified || []).length;
  return Math.max(0, total - 1);
};

export const selectAdaptiveStyle = (
  profile: IStudentProfile,
  recentMessages: IMessage[],
  conversation: IConversation
): PedagogyStyle => {
  // 1. Student has an explicit preference
  if (profile.preferredStyle && profile.preferredStyle !== 'auto') {
    return profile.preferredStyle as PedagogyStyle;
  }

  // 2. Find the style most recently used by Adapti in this session
  const lastAssistantStyle = [...(conversation.messages || [])]
    .reverse()
    .find((m) => m.role === 'assistant' && m.pedagogyStyle)?.pedagogyStyle as StyleKey | undefined;

  // 3. Repeated mistake pattern → step down
  const repeats = countRepeatedMistakesInSession(conversation);
  if (repeats >= 1) {
    return simplerStyle(lastAssistantStyle || null);
  }

  // 4. Low mastery → step_by_step foundations
  if (profile.topicsMastered.length > 0 && avgMastery(profile) < 0.35) {
    return 'step_by_step';
  }

  // 5. Explicit visual request
  const recentText = recentMessages
    .slice(-3)
    .map((m) => m.content)
    .join(' ')
    .toLowerCase();
  if (/\b(show me|picture|diagram|visual|draw|sketch)\b/.test(recentText)) {
    return 'visual_hint';
  }

  // 6. Frustration / confusion → analogy
  if (profile.frustrationCount >= 3 || profile.currentMood === 'frustrated') {
    return 'analogy_based';
  }
  if (profile.currentMood === 'confused') {
    return 'step_by_step';
  }

  // 7. Highest historical effectiveness
  const fallback = selectPedagogyStyle(profile, recentMessages);
  return fallback as PedagogyStyle;
};

export interface MistakeDetection {
  containsMistake: boolean;
  mistakeType: 'conceptual' | 'computational' | 'procedural' | 'notation' | null;
  specificPattern: string | null;
  confidence: number;
}

const stripJsonFence = (text: string): string => {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  const objStart = text.indexOf('{');
  const objEnd = text.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    return text.slice(objStart, objEnd + 1);
  }
  return text.trim();
};

export const detectMistakePattern = async (
  userMessage: string,
  topic: string,
  geminiFlash: { generateContent: (p: string) => Promise<{ response: { text: () => string } }> }
): Promise<MistakeDetection> => {
  const prompt = `
Analyze this student response for common mistake patterns.
Topic: ${topic}
Student said: "${userMessage}"

Respond with ONLY a JSON object (no markdown fences, no prose):
{
  "containsMistake": boolean,
  "mistakeType": "conceptual" | "computational" | "procedural" | "notation" | null,
  "specificPattern": string | null,
  "confidence": number
}
`;
  const result = await geminiFlash.generateContent(prompt);
  const raw = result.response.text();
  try {
    return JSON.parse(stripJsonFence(raw));
  } catch {
    return {
      containsMistake: false,
      mistakeType: null,
      specificPattern: null,
      confidence: 0,
    };
  }
};

export interface SessionData {
  mistakesIdentified: { topic: string; pattern: string }[];
  breakthroughs: string[];
  pedagogyStyle?: PedagogyStyle;
  wasSuccessful?: boolean;
}

export const updateStudentProfile = async (
  profile: IStudentProfile,
  sessionData: SessionData
): Promise<void> => {
  for (const mistake of sessionData.mistakesIdentified) {
    const existing = profile.weakAreas.find((w) => w.topic === mistake.topic);
    if (existing) {
      existing.occurrenceCount++;
      existing.lastSeen = new Date();
      if (!existing.mistakePatterns.includes(mistake.pattern)) {
        existing.mistakePatterns.push(mistake.pattern);
      }
    } else {
      profile.weakAreas.push({
        topic: mistake.topic,
        severity: 'mild',
        mistakePatterns: [mistake.pattern],
        firstIdentified: new Date(),
        lastSeen: new Date(),
        occurrenceCount: 1,
      });
    }
  }

  for (const topic of sessionData.breakthroughs) {
    const existing = profile.topicsMastered.find((t) => t.topic === topic);
    if (existing) {
      existing.masteryLevel = Math.min(1.0, existing.masteryLevel + 0.1);
      existing.evidenceCount++;
    } else {
      profile.topicsMastered.push({
        topic,
        masteryLevel: 0.3,
        lastAssessed: new Date(),
        evidenceCount: 1,
      });
    }

    profile.weakAreas = profile.weakAreas.filter(
      (w) =>
        w.topic !== topic ||
        (profile.topicsMastered.find((t) => t.topic === topic)?.masteryLevel ?? 0) < 0.7
    );
  }

  const usedStyle = sessionData.pedagogyStyle;
  if (usedStyle && sessionData.wasSuccessful !== undefined) {
    profile.styleEffectiveness[usedStyle].attempts++;
    if (sessionData.wasSuccessful) {
      profile.styleEffectiveness[usedStyle].successes++;
    }
  }

  await profile.save();
};
