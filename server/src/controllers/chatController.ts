// Chat controller: session lifecycle + Gemini-powered message exchange.
import { Response } from 'express';
import Conversation from '../models/Conversation';
import StudentProfile from '../models/StudentProfile';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { geminiPro, geminiFlash } from '../config/gemini';
import { buildSystemPrompt, PedagogyStyle } from '../services/geminiService';
import { buildConversationContext } from '../services/conversationManager';
import { detectMistakePattern, updateStudentProfile } from '../services/adaptiveEngine';

const getOrCreateProfile = async (userId: string) => {
  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });
  return profile;
};

export const startSession = async (req: AuthRequest, res: Response) => {
  const { subject, topic } = req.body || {};
  if (!subject) return res.status(400).json({ message: 'subject required' });

  const conversation = await Conversation.create({
    userId: req.userId,
    subject,
    topic,
    messages: [],
    topicsDiscussed: topic ? [topic] : [],
    mistakesIdentified: [],
    breakthroughs: [],
    isActive: true,
  });

  const profile = await getOrCreateProfile(req.userId!);
  profile.totalSessions += 1;
  profile.lastActiveDate = new Date();
  await profile.save();

  // --- Guided journey: generate a personalized welcome-back opening message. ---
  // If the student has any prior context (past sessions, weak areas, mastered
  // topics), we ask Gemini Flash to write the first assistant bubble using the
  // memory block — so the chat opens with a real "Welcome back, last time you
  // struggled with X, let's try Y today" instead of a generic templated hello.
  let openingMessage: string | null = null;
  try {
    const hasHistory =
      profile.totalSessions > 1 ||
      profile.weakAreas.length > 0 ||
      profile.topicsMastered.length > 0;

    if (hasHistory) {
      const memory = await buildConversationContext(
        req.userId!,
        String(conversation._id)
      );
      const openingPrompt = `You are ADAPTI, a warm, patient tutor greeting ${memory.userName} as they start a new session on "${topic || subject}".

Use the memory block below to write a SHORT (2-4 sentences) personalized welcome message. Reference something specific and real from their history — a past struggle, a breakthrough, a topic they're close to mastering — so they feel like you genuinely remember them. End with a concrete, inviting question about today's topic. Do NOT fabricate history not listed in the memory.

${memory.stateSummary}

Write ONLY the greeting as Adapti. No prefix, no quotes, no JSON — just the message.`;

      try {
        const result = await geminiFlash.generateContent(openingPrompt);
        openingMessage = result.response.text().trim();
      } catch {
        openingMessage = null;
      }

      if (openingMessage) {
        await Conversation.findByIdAndUpdate(conversation._id, {
          $push: {
            messages: {
              role: 'assistant',
              content: openingMessage,
              timestamp: new Date(),
              pedagogyStyle: memory.chosenStyle,
            },
          },
        });
      }
    }
  } catch {
    openingMessage = null;
  }

  return res.status(201).json({
    sessionId: conversation._id,
    conversation,
    openingMessage,
  });
};

export const sendMessage = async (req: AuthRequest, res: Response) => {
  const { sessionId } = req.params;
  const { content } = req.body || {};
  if (!content) return res.status(400).json({ message: 'content required' });

  // 1. Append the user's message first so it appears in the memory window.
  const preConv = await Conversation.findOneAndUpdate(
    { _id: sessionId, userId: req.userId },
    {
      $push: {
        messages: { role: 'user', content, timestamp: new Date() },
      },
    },
    { new: true }
  );
  if (!preConv) return res.status(404).json({ message: 'Session not found' });

  // 2. Retrieve memory: profile + last 10 messages + past session summaries,
  //    pick the adaptive style, and build the state summary text block.
  const memory = await buildConversationContext(req.userId!, sessionId);
  const style: PedagogyStyle = memory.chosenStyle;

  // 3. Build the full system prompt, then append the memory block + recent transcript.
  const systemPrompt = buildSystemPrompt(
    Object.assign(memory.profile, { name: memory.userName }),
    style,
    { summary: preConv.summary }
  );

  const history = memory.recentMessages
    .map((m) => `${m.role === 'user' ? 'Student' : 'Adapti'}: ${m.content}`)
    .join('\n');

  const prompt = `${systemPrompt}\n\n${memory.stateSummary}\n\n###CURRENT CONVERSATION TRANSCRIPT###\n${history}\n\nAdapti:`;

  let assistantText = '';
  try {
    const result = await geminiPro.generateContent(prompt);
    assistantText = result.response.text().trim();
  } catch (err: any) {
    try {
      const fallback = await geminiFlash.generateContent(prompt);
      assistantText = fallback.response.text().trim();
    } catch (err2: any) {
      return res.status(502).json({ message: 'Gemini error', error: err2.message });
    }
  }

  const assistantTimestamp = new Date();
  const updatedConv = await Conversation.findOneAndUpdate(
    { _id: sessionId, userId: req.userId },
    {
      $push: {
        messages: {
          role: 'assistant',
          content: assistantText,
          timestamp: assistantTimestamp,
          pedagogyStyle: style,
        },
      },
    },
    { new: true }
  );

  memory.profile.totalMessages += 2;
  memory.profile.lastActiveDate = new Date();

  const topicLabel = preConv.topic || preConv.subject || 'general';

  // --- Phase 2b: breakthrough detection → mastery grows → weakAreas heal. ---
  // Keyword heuristic (cheap + deterministic). When a student signals they
  // understood something, we immediately run the "healing" pass via
  // updateStudentProfile: masteryLevel += 0.1 and weakAreas are stripped
  // when masteryLevel crosses 0.7.
  const isBreakthrough =
    /\b(i get it|got it|makes sense|i understand|that clicks|oh i see|aha|finally|now i see|i see it now|that helps|now it makes sense|crystal clear|figured it out|i solved it|it works now|that worked)\b/i.test(
      content
    );
  if (isBreakthrough) {
    memory.profile.frustrationCount = 0;
    memory.profile.currentMood = 'confident';
    await Conversation.findOneAndUpdate(
      { _id: sessionId, userId: req.userId },
      { $push: { breakthroughs: topicLabel } }
    );
    await updateStudentProfile(memory.profile, {
      mistakesIdentified: [],
      breakthroughs: [topicLabel],
      pedagogyStyle: style,
      wasSuccessful: true,
    });
  } else {
    await memory.profile.save();
  }

  // --- Phase 2a: detect mistake pattern in the user's message and persist it. ---
  // Runs in the background so it doesn't block the response.
  // Skip entirely if this turn was already classified as a breakthrough — otherwise
  // Gemini will flag "crystal clear / I got it" as "overconfidence" and undo the heal.
  if (isBreakthrough) {
    const saved = updatedConv?.messages[updatedConv.messages.length - 1] as any;
    return res.json({
      message: {
        id: String(saved?._id || Date.now()),
        role: 'assistant',
        content: assistantText,
        timestamp: assistantTimestamp,
        pedagogyStyle: style,
      },
      pedagogyStyle: style,
    });
  }

  detectMistakePattern(content, topicLabel, geminiFlash)
    .then(async (detection) => {
      if (!detection?.containsMistake || !detection.specificPattern) return;
      await Conversation.findOneAndUpdate(
        { _id: sessionId, userId: req.userId },
        {
          $push: {
            mistakesIdentified: {
              topic: topicLabel,
              pattern: detection.specificPattern,
              corrected: false,
            },
          },
        }
      );
      const fresh = await (
        await import('../models/StudentProfile')
      ).default.findOne({ userId: req.userId });
      if (!fresh) return;
      await updateStudentProfile(fresh, {
        mistakesIdentified: [{ topic: topicLabel, pattern: detection.specificPattern }],
        breakthroughs: [],
        pedagogyStyle: style,
        wasSuccessful: false,
      });
    })
    .catch((err) => console.error('mistake detection failed:', err?.message));

  const saved = updatedConv?.messages[updatedConv.messages.length - 1] as any;
  return res.json({
    message: {
      id: String(saved?._id || Date.now()),
      role: 'assistant',
      content: assistantText,
      timestamp: assistantTimestamp,
      pedagogyStyle: style,
    },
    pedagogyStyle: style,
  });
};

export const getSession = async (req: AuthRequest, res: Response) => {
  const { sessionId } = req.params;
  const conversation = await Conversation.findOne({ _id: sessionId, userId: req.userId });
  if (!conversation) return res.status(404).json({ message: 'Session not found' });
  return res.json({ conversation });
};

export const endSession = async (req: AuthRequest, res: Response) => {
  const { sessionId } = req.params;
  const conversation = await Conversation.findOne({ _id: sessionId, userId: req.userId });
  if (!conversation) return res.status(404).json({ message: 'Session not found' });

  conversation.isActive = false;
  conversation.endedAt = new Date();

  if (conversation.messages.length > 1) {
    try {
      const transcript = conversation.messages
        .map((m) => `${m.role}: ${m.content}`)
        .join('\n');
      const summaryPrompt = `Summarize this tutoring session in 2-3 sentences, noting topics covered and breakthroughs.\n\n${transcript}`;
      const summary = await geminiFlash.generateContent(summaryPrompt);
      conversation.summary = summary.response.text().trim();
    } catch {
      conversation.summary = 'Session ended.';
    }
  }

  await conversation.save();
  return res.json({ conversation });
};

export const getHistory = async (req: AuthRequest, res: Response) => {
  const conversations = await Conversation.find({ userId: req.userId })
    .sort({ startedAt: -1 })
    .limit(30)
    .select('subject topic summary startedAt endedAt isActive messages');
  return res.json({
    conversations: conversations.map((c) => ({
      id: c._id,
      subject: c.subject,
      topic: c.topic,
      summary: c.summary,
      startedAt: c.startedAt,
      endedAt: c.endedAt,
      isActive: c.isActive,
      messageCount: c.messages.length,
    })),
  });
};
