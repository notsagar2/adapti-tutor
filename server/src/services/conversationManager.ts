// conversationManager — the "Memory" layer for Goal 2.
//
// Responsibilities:
//   1. Retrieve the StudentProfile + last 10 messages of the *current* conversation
//      + a short history of *past* conversations (their summaries).
//   2. Synthesize a compact "State Summary" block that gets injected into the
//      Gemini system prompt so the tutor can acknowledge past interactions.
//   3. Choose a memory-aware pedagogy style via the adaptiveEngine Style Switcher.
//
// This file deliberately does not talk to Gemini directly — it produces
// plain strings / structured data that geminiService and chatController consume.

import { Types } from 'mongoose';
import Conversation, { IConversation, IMessage } from '../models/Conversation';
import StudentProfile, { IStudentProfile } from '../models/StudentProfile';
import User from '../models/User';
import Quiz from '../models/Quiz';
import { selectAdaptiveStyle } from './adaptiveEngine';
import { PedagogyStyle } from './geminiService';

const RECENT_MESSAGE_LIMIT = 10;
const PAST_SESSION_LIMIT = 5;
const RECENT_PRACTICE_LIMIT = 3;

export interface RecentPracticeSnapshot {
  title: string;
  mode: 'quiz' | 'qa';
  topic?: string;
  score: number;          // 0..1
  total: number;
  completedAt?: Date;
  topGaps: string[];      // conceptual gap labels from wrong answers
}

export interface ConversationMemory {
  profile: IStudentProfile;
  userName: string;
  currentConversation: IConversation;
  recentMessages: IMessage[];
  pastSessions: Array<{
    subject: string;
    topic?: string;
    summary?: string;
    endedAt?: Date;
    mistakes: string[];
    breakthroughs: string[];
  }>;
  recentPractice: RecentPracticeSnapshot[];
  stateSummary: string;
  chosenStyle: PedagogyStyle;
}

const ensureProfile = async (userId: Types.ObjectId | string): Promise<IStudentProfile> => {
  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });
  return profile;
};

/**
 * Retrieve the data the tutor needs to "remember":
 *  - StudentProfile (mastered_topics, weak_areas, mistake_patterns, learning_pace)
 *  - Last N messages of the *current* conversation
 *  - Summaries of up to 5 prior conversations
 */
export const retrieveConversationMemory = async (
  userId: string,
  conversationId: string
): Promise<Omit<ConversationMemory, 'stateSummary' | 'chosenStyle'>> => {
  const [profile, user, currentConversation, pastConversations, recentQuizzes] = await Promise.all([
    ensureProfile(userId),
    User.findById(userId).select('name').lean(),
    Conversation.findOne({ _id: conversationId, userId }),
    Conversation.find({
      userId,
      _id: { $ne: new Types.ObjectId(conversationId) },
    })
      .sort({ startedAt: -1 })
      .limit(PAST_SESSION_LIMIT)
      .lean(),
    Quiz.find({ userId, completedAt: { $ne: null } })
      .sort({ completedAt: -1 })
      .limit(RECENT_PRACTICE_LIMIT)
      .select('title mode topic score totalQuestions completedAt questions questionResults')
      .lean(),
  ]);

  if (!currentConversation) {
    throw new Error('Conversation not found for memory retrieval');
  }

  const recentMessages = (currentConversation.messages || []).slice(-RECENT_MESSAGE_LIMIT);

  const pastSessions = (pastConversations || []).map((c) => ({
    subject: c.subject,
    topic: c.topic,
    summary: c.summary,
    endedAt: c.endedAt,
    mistakes: (c.mistakesIdentified || []).map((m: any) => `${m.topic}:${m.pattern}`),
    breakthroughs: c.breakthroughs || [],
  }));

  // Cross-feature sync: chat should know what the student just did in practice.
  // We derive topGaps from the wrong questions' targetedWeakArea + difficulty
  // so the tutor can say "you just missed two medium DP questions — let's
  // unpack why". Uses whatever data was persisted by submitQuiz.
  const recentPractice: RecentPracticeSnapshot[] = (recentQuizzes || []).map((q: any) => {
    const results = q.questionResults || [];
    const questions = q.questions || [];
    const topGaps: string[] = [];
    results.forEach((r: any, i: number) => {
      const question = questions[i];
      if (!question) return;
      const isCorrect = q.mode === 'qa' ? (r.aiScore ?? 0) >= 70 : !!r.isCorrect;
      if (!isCorrect && question.targetedWeakArea) {
        topGaps.push(`${question.targetedWeakArea} (${question.difficulty || 'medium'})`);
      }
    });
    return {
      title: q.title || 'Practice',
      mode: q.mode || 'quiz',
      topic: q.topic,
      score: q.score ?? 0,
      total: q.totalQuestions ?? questions.length,
      completedAt: q.completedAt,
      topGaps: topGaps.slice(0, 4),
    };
  });

  return {
    profile,
    userName: (user as any)?.name || 'friend',
    currentConversation,
    recentMessages,
    pastSessions,
    recentPractice,
  };
};

/**
 * Build the "State Summary" text block injected into the system prompt.
 * This is the bridge between the Memory and the Prompt — the tutor should
 * reference this data explicitly in its reply.
 */
export const buildStateSummary = (
  memory: Omit<ConversationMemory, 'stateSummary' | 'chosenStyle'>
): string => {
  const { profile, userName, currentConversation, recentMessages, pastSessions, recentPractice } = memory;

  const masteredLines =
    profile.topicsMastered.length > 0
      ? profile.topicsMastered
        .slice(0, 6)
        .map(
          (t) =>
            `  • ${t.topic} (mastery ${(t.masteryLevel * 100).toFixed(0)}%, ${t.evidenceCount} correct)`
        )
        .join('\n')
      : '  • (none yet — this student is early in their journey)';

  const weakLines =
    profile.weakAreas.length > 0
      ? profile.weakAreas
        .slice(0, 6)
        .map(
          (w) =>
            `  • ${w.topic} [${w.severity}] — patterns: ${(w.mistakePatterns || []).join(', ') || 'generic'} (seen ${w.occurrenceCount}x)`
        )
        .join('\n')
      : '  • (none identified yet)';

  const styleStats = profile.styleEffectiveness;
  const effLine = (key: 'step_by_step' | 'analogy_based' | 'visual_hint') => {
    const s = styleStats?.[key];
    if (!s || !s.attempts) return `${key}: untested`;
    return `${key}: ${s.successes}/${s.attempts} (${((s.successes / s.attempts) * 100).toFixed(0)}%)`;
  };

  const pastLines =
    pastSessions.length > 0
      ? pastSessions
        .map((p, i) => {
          const when = p.endedAt ? new Date(p.endedAt).toISOString().slice(0, 10) : 'in progress';
          const bits: string[] = [`  ${i + 1}. [${when}] ${p.subject}${p.topic ? ' — ' + p.topic : ''}`];
          if (p.summary) bits.push(`     summary: ${p.summary.replace(/\s+/g, ' ').slice(0, 200)}`);
          if (p.mistakes.length) bits.push(`     mistakes: ${p.mistakes.slice(0, 3).join('; ')}`);
          if (p.breakthroughs.length) bits.push(`     wins: ${p.breakthroughs.slice(0, 3).join('; ')}`);
          return bits.join('\n');
        })
        .join('\n')
      : '  (no prior sessions — this is their first conversation with you)';

  const recentTranscript =
    recentMessages.length > 0
      ? recentMessages
        .map((m) => `    ${m.role === 'user' ? 'Student' : 'Adapti'}: ${m.content.replace(/\s+/g, ' ').slice(0, 280)}`)
        .join('\n')
      : '    (this is the first message in the session)';

  const currentMistakes = (currentConversation.mistakesIdentified || [])
    .map((m: any) => `${m.topic}:${m.pattern}`)
    .slice(0, 4)
    .join(', ');

  return `
###MEMORY (what you remember about ${userName})###

— STATIC TAG —
  • proficiency level: **${profile.proficiencyLevel || 'beginner'}** (set at onboarding — calibrate vocabulary and depth accordingly)

— MASTERED TOPICS —
${masteredLines}

— WEAK AREAS & MISTAKE PATTERNS —
${weakLines}

— LEARNING PACE & MOOD —
  • total sessions: ${profile.totalSessions}
  • total messages: ${profile.totalMessages}
  • streak: ${profile.streakDays} day(s)
  • current mood: ${profile.currentMood}
  • frustration: ${profile.frustrationCount}/5
  • preferred style: ${profile.preferredStyle}
  • style effectiveness: ${effLine('step_by_step')} | ${effLine('analogy_based')} | ${effLine('visual_hint')}

— RECENT PRACTICE RESULTS (most recent first) —
${recentPractice.length > 0
      ? recentPractice
        .map((p, i) => {
          const when = p.completedAt ? new Date(p.completedAt).toISOString().slice(0, 10) : '';
          const pct = Math.round((p.score || 0) * 100);
          const gaps = p.topGaps.length > 0 ? ` | gaps: ${p.topGaps.join('; ')}` : '';
          const mode = (p.mode || 'quiz').toString().toUpperCase();
          return `  ${i + 1}. [${when}] ${mode} "${p.title}" — ${pct}% (${p.total} q)${gaps}`;
        })
        .join('\n')
      : '  (no practice sessions yet)'
    }

— RECENT SESSIONS (most recent first) —
${pastLines}

— CURRENT SESSION SO FAR —
  subject: ${currentConversation.subject}${currentConversation.topic ? ' / ' + currentConversation.topic : ''}
  messages so far: ${currentConversation.messages?.length || 0}
  mistakes in this session: ${currentMistakes || '(none)'}

— LAST ${RECENT_MESSAGE_LIMIT} MESSAGES (this session) —
${recentTranscript}

###MEMORY-DRIVEN INSTRUCTIONS###
1. When it fits naturally, explicitly acknowledge the student's history. Examples:
   - "Last time you struggled with {weak_area} — let's try a different angle today."
   - "You nailed {mastered_topic} before, so you already know the foundation for this."
   - "I noticed you made the {mistake_pattern} mistake earlier in this session — watch for it here."
2. Do NOT fabricate history. Only reference the topics, mistakes, and wins listed above.
3. Adapt depth to the student's mastery level — don't re-explain things they've mastered.
4. If they have a repeated mistake pattern, address it directly and show the correct reasoning.
`.trim();
};

/**
 * Top-level: retrieve memory, build state summary, pick adaptive style.
 * This is the single function the chatController calls before each Gemini turn.
 */
export const buildConversationContext = async (
  userId: string,
  conversationId: string
): Promise<ConversationMemory> => {
  const memory = await retrieveConversationMemory(userId, conversationId);
  const stateSummary = buildStateSummary(memory);
  const chosenStyle = selectAdaptiveStyle(
    memory.profile,
    memory.recentMessages,
    memory.currentConversation
  );
  return { ...memory, stateSummary, chosenStyle };
};
