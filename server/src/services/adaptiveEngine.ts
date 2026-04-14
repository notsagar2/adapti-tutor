// Adaptive engine: selects pedagogy style and maintains the student profile.
import { IStudentProfile } from '../models/StudentProfile';
import { IMessage } from '../models/Conversation';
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

export interface MistakeDetection {
  containsMistake: boolean;
  mistakeType: 'conceptual' | 'computational' | 'procedural' | 'notation' | null;
  specificPattern: string | null;
  confidence: number;
}

export const detectMistakePattern = async (
  userMessage: string,
  topic: string,
  geminiFlash: { generateContent: (p: string) => Promise<{ response: { text: () => string } }> }
): Promise<MistakeDetection> => {
  const prompt = `
Analyze this student response for common mistake patterns.
Topic: ${topic}
Student said: "${userMessage}"

Respond in JSON:
{
  "containsMistake": boolean,
  "mistakeType": "conceptual" | "computational" | "procedural" | "notation" | null,
  "specificPattern": string | null,
  "confidence": number
}
`;
  const result = await geminiFlash.generateContent(prompt);
  return JSON.parse(result.response.text());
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
